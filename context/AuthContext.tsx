import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import { auth, googleProvider, db } from '../utils/firebase';
import { logUserActivity } from '../utils/activityLogger';
import { doc, onSnapshot, collection, addDoc, serverTimestamp, updateDoc, getDoc, setDoc } from 'firebase/firestore';
import { UserStats } from '../types';

interface AuthContextType {
    user: User | null;
    userRole: 'free' | 'pro' | 'admin';
    userStats: UserStats | null;
    loading: boolean;
    signInWithGoogle: () => Promise<void>;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
    user: null,
    userRole: 'free',
    userStats: null,
    loading: true,
    signInWithGoogle: async () => { },
    logout: async () => { },
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [userRole, setUserRole] = useState<'free' | 'pro' | 'admin'>('free');
    const [userStats, setUserStats] = useState<UserStats | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
            setUser(currentUser);
            if (!currentUser) {
                setUserRole('free');
                setUserStats(null);
                setLoading(false);
            }
        });
        return () => unsubscribeAuth();
    }, []);

    // Deadline Check Automation
    useEffect(() => {
        if (!user) return;

        const checkDeadlines = async () => {
            // Import dynamically to avoid circle deps or if not needed immediately
            const { sendDeadlineMissedEmail } = await import('../utils/emailService');
            const { collection, query, where, getDocs, updateDoc, doc } = await import('firebase/firestore');

            const now = new Date();
            const q = query(
                collection(db, 'tasks'),
                where('userId', '==', user.uid),
                where('completed', '==', false),
                where('deadlineNotified', '==', false)
            );

            const snapshot = await getDocs(q);
            snapshot.docs.forEach(async (docSnap) => {
                const task = { id: docSnap.id, ...docSnap.data() } as any;
                if (task.dueDate) {
                    const dueDate = task.dueDate.toDate ? task.dueDate.toDate() : new Date(task.dueDate);
                    if (now > dueDate) {
                        try {
                            // Fetch full user data if needed, or use current user context
                            await sendDeadlineMissedEmail(task, user as any);
                            await updateDoc(doc(db, 'tasks', task.id), { deadlineNotified: true });
                            console.log(`Deadline missed email sent for task: ${task.text}`);
                        } catch (err) {
                            console.error("Error sending deadline email:", err);
                        }
                    }
                }
            });
        };

        const intervalId = setInterval(checkDeadlines, 60000); // Check every minute
        checkDeadlines(); // Run immediately on mount

        return () => clearInterval(intervalId);
    }, [user]);

    // Seperate effect for Firestore listener to depend on 'user'
    useEffect(() => {
        if (!user) return;

        console.log("Listening for profile updates for:", user.uid);
        const userRef = doc(db, 'users', user.uid);
        const unsubscribeFirestore = onSnapshot(userRef, async (snapshot) => {
            if (snapshot.exists()) {
                const data = snapshot.data();
                // Prioritize Admin, then Pro
                let role: 'free' | 'pro' | 'admin' = 'free';

                if (user.email === 'udaykiranvempati123@gmail.com') {
                    role = 'admin';
                    // Auto-promote in Firestore if not already (Fixes Permission Denied errors)
                    if (data.role !== 'admin') {
                        updateDoc(userRef, { role: 'admin' }).catch(e => console.error("Auto-promote failed", e));
                    }
                } else if (data.role === 'admin') {
                    role = 'admin';
                } else if (data.role === 'pro' || data.plan === 'pro' || data.plan === 'premium') {
                    role = 'pro';
                }

                setUserRole(role);

                // Determine Tutorial Status:
                // If explicitly set in DB, use it.
                // If missing (legacy user), check if they have activity (XP > 0 or taskCount > 0). 
                // If active, assume they've seen it/don't need it. If fresh, show it.
                const isLegacyActiveUser = (data.xp && data.xp > 0) || (data.taskCount && data.taskCount > 0);
                const hasSeenTutorial = data.hasSeenTutorial !== undefined
                    ? data.hasSeenTutorial
                    : isLegacyActiveUser;

                // Parse Stats
                setUserStats({
                    xp: data.xp || 0,
                    level: data.level || 1,
                    streak: data.streak || 0,
                    lastActive: data.lastActive || Date.now(),
                    activityHistory: data.activityHistory || {},
                    hasSeenTutorial: hasSeenTutorial,
                    taskCount: data.taskCount || 0
                });
            } else {
                // Self-Healing: If user is authenticated but has no doc, create it.
                console.warn("User document missing for authenticated user. Creating profile...", user.uid);
                try {
                    await setDoc(userRef, {
                        email: user.email,
                        displayName: user.displayName,
                        photoURL: user.photoURL,
                        createdAt: serverTimestamp(),
                        lastActive: serverTimestamp(),
                        role: 'free',
                        taskCount: 0,
                        hasSeenTutorial: false
                    });
                    // The snapshot listener will fire again after this write, 
                    // so we don't need to manually set state here, 
                    // but setting defaults prevents UI flash.
                } catch (err) {
                    console.error("Failed to auto-create user profile:", err);
                }

                setUserRole('free');
                setUserStats({ xp: 0, level: 1, streak: 0, lastActive: Date.now(), activityHistory: {}, hasSeenTutorial: false, taskCount: 0 });
            }
            setLoading(false);
        }, (error) => {
            console.error("Error listening to user profile:", error);
            setUserRole('free');
            setUserStats(null);
            setLoading(false);
        });

        return () => unsubscribeFirestore();
    }, [user]);

    const signInWithGoogle = async () => {
        try {
            googleProvider.setCustomParameters({
                prompt: 'select_account'
            });
            const result = await signInWithPopup(auth, googleProvider);
            if (result.user) {
                // Check if user exists in Firestore
                const userRef = doc(db, 'users', result.user.uid);

                const userSnap = await getDoc(userRef);

                if (!userSnap.exists()) {
                    await setDoc(userRef, {
                        email: result.user.email,
                        displayName: result.user.displayName,
                        photoURL: result.user.photoURL,
                        createdAt: serverTimestamp(),
                        lastActive: serverTimestamp(),
                        role: 'free',
                        taskCount: 0,
                        hasSeenTutorial: false
                    });
                    // LOG ACTIVITY: NEW USER
                    await logUserActivity(result.user.uid, 'LOGIN', 'User registered and logged in with Google');
                } else {
                    await updateDoc(userRef, {
                        lastActive: serverTimestamp()
                    });
                    // LOG ACTIVITY: LOGIN
                    await logUserActivity(result.user.uid, 'LOGIN', 'User logged in with Google');
                }

                await addDoc(collection(db, 'login_logs'), {
                    email: result.user.email,
                    userId: result.user.uid,
                    displayName: result.user.displayName,
                    timestamp: serverTimestamp(),
                    method: 'google',
                    userAgent: navigator.userAgent
                });
            }
        } catch (error) {
            console.error("Error signing in with Google", error);
        }
    };

    const logout = async () => {
        try {
            if (user) {
                // LOG ACTIVITY: LOGOUT
                await logUserActivity(user.uid, 'LOGOUT', 'User logged out');
            }
            await signOut(auth);
            setUserRole('free');
            setUserStats(null);
        } catch (error) {
            console.error("Error signing out", error);
        }
    };

    return (
        <AuthContext.Provider value={{ user, userRole, userStats, loading, signInWithGoogle, logout }}>
            {children}
        </AuthContext.Provider>
    );
};
