import { useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { db } from '../utils/firebase';
import { doc, increment, setDoc } from 'firebase/firestore';
import { useToast } from '../context/ToastContext';
import { useSound } from './useSound';
import confetti from 'canvas-confetti';

export const useGamification = () => {
    const { user, userStats } = useAuth();
    const { showToast } = useToast();
    const { play } = useSound();

    const addXP = useCallback(async (amount: number, reason: string) => {
        if (!user || amount <= 0) return;

        try {
            const userRef = doc(db, 'users', user.uid);

            // Optimistic update values
            const currentXP = userStats?.xp || 0;
            const currentLevel = userStats?.level || 1;
            const newXP = currentXP + amount;

            // Calculate new level
            // Formula: Level 1 = 0-99 XP, Level 2 = 100-199 XP, etc.
            const newLevel = Math.floor(newXP / 100) + 1;
            const isLevelUp = newLevel > currentLevel;

            const todayStr = new Date().toISOString().split('T')[0];

            // 1. Show XP Toast
            if (isLevelUp) {
                play('success');
                confetti({
                    particleCount: 150,
                    spread: 70,
                    origin: { y: 0.6 },
                    colors: ['#FFD700', '#FFA500', '#FF4500']
                });
                showToast(`Level Up!`, 'level-up', `You reached Level ${newLevel}!`, 5000);
            } else {
                // play('pop'); // Optional: too noisy?
                showToast(`+${amount} XP`, 'xp', reason);
            }

            // 2. Manage Streak (Simplified logic reuse)
            let newStreak = userStats?.streak || 0;
            const lastActive = userStats?.lastActive || 0;
            const now = new Date();
            const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
            const lastActiveDate = new Date(lastActive);
            const lastActiveDayStart = new Date(lastActiveDate.getFullYear(), lastActiveDate.getMonth(), lastActiveDate.getDate()).getTime();
            const oneDay = 24 * 60 * 60 * 1000;

            if (lastActiveDayStart < todayStart) {
                if (lastActiveDayStart === todayStart - oneDay) {
                    newStreak += 1;
                } else {
                    newStreak = 1; // Reset if missed a day
                }
            }
            // If already active today, keep streak same

            // 3. Update Firestore
            await setDoc(userRef, {
                xp: increment(amount),
                level: newLevel,
                streak: newStreak,
                lastActive: Date.now(),
                taskCount: increment(reason.includes('Task') ? 1 : 0),
                [`activityHistory.${todayStr}`]: increment(1)
            }, { merge: true });

        } catch (error) {
            console.error("Error adding XP:", error);
            showToast("Failed to sync progress", "error");
        }
    }, [user, userStats, showToast, play]);

    return { addXP };
};
