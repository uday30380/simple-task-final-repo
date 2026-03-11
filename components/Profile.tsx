import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { db } from '../utils/firebase';
import { logUserActivity } from '../utils/activityLogger';
import { collection, query, where, getCountFromServer, doc, updateDoc, orderBy, limit, getDocs } from 'firebase/firestore';
import { UserIcon, MailIcon, ShieldIcon, RocketIcon, TargetIcon, CheckIcon, AwardIcon, ActivityIcon } from './Icons';
import { Star, Zap } from 'lucide-react';
import { Task } from '../types';

interface ActivityLog {
    id: string;
    type: string;
    description: string;
    timestamp: any;
    metadata?: any;
}

// Define prop interface - no props needed
const Profile: React.FC = () => {
    const { user, logout, userStats } = useAuth();
    const [stats, setStats] = useState({ total: 0, completed: 0, pending: 0 });
    const [isEditing, setIsEditing] = useState(false);
    const [newName, setNewName] = useState(user?.displayName || '');

    // New State for Tabs & Data
    const [activeTab, setActiveTab] = useState<'overview' | 'tasks' | 'activity'>('overview');
    const [tasks, setTasks] = useState<Task[]>([]);
    const [activities, setActivities] = useState<ActivityLog[]>([]);
    const [loadingData, setLoadingData] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            if (!user) return;
            try {
                // Fetch Stats
                const tasksRef = collection(db, 'tasks');
                const q = query(tasksRef, where('userId', '==', user.uid));
                const snapshot = await getCountFromServer(q);
                const total = snapshot.data().count;

                const qCompleted = query(tasksRef, where('userId', '==', user.uid), where('completed', '==', true));
                const snapshotCompleted = await getCountFromServer(qCompleted);
                const completed = snapshotCompleted.data().count;

                setStats({ total, completed, pending: total - completed });

                // Fetch Detailed Data if tab is not overview
                if (activeTab !== 'overview') {
                    setLoadingData(true);

                    // Fetch Tasks
                    const qTasks = query(tasksRef, where('userId', '==', user.uid), orderBy('createdAt', 'desc'));
                    const taskSnap = await getDocs(qTasks);
                    setTasks(taskSnap.docs.map(d => ({ id: d.id, ...d.data() } as Task)));

                    // Fetch Activities
                    const qActivities = query(
                        collection(db, 'user_activities'),
                        where('userId', '==', user.uid),
                        orderBy('timestamp', 'desc'),
                        limit(50)
                    );

                    try {
                        const activitySnap = await getDocs(qActivities);
                        setActivities(activitySnap.docs.map(d => ({ id: d.id, ...d.data() } as ActivityLog)));
                    } catch (err: any) {
                        console.error("Activity Log Error:", err);
                        // Fallback or specific index error handling if needed, 
                        // though we expect indexes to be present now.
                        if (err.code === 'failed-precondition' || err.message.includes('index')) {
                            console.warn("Index missing for user_activities. Check console link.");
                        }
                    }

                    setLoadingData(false);
                }

            } catch (error) {
                console.error("Error fetching data:", error);
                setLoadingData(false);
            }
        };
        fetchData();
    }, [user, activeTab]);

    const handleUpdateProfile = async () => {
        if (!user || !newName.trim()) return;
        try {
            await updateDoc(doc(db, 'users', user.uid), {
                displayName: newName
            });
            await logUserActivity(user.uid, 'PROFILE_UPDATE', `Updated profile name to "${newName}"`);
            setIsEditing(false);
            window.location.reload(); // Simple reload to reflect changes in context
        } catch (error) {
            console.error("Error updating profile:", error);
        }
    };

    const formatDate = (timestamp: any) => {
        if (!timestamp) return 'N/A';
        const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
        return date.toLocaleString();
    };

    // Badges Configuration
    const badges = [
        { id: 'novice', name: 'Novice', description: 'Reach Level 2', icon: <UserIcon size={24} />, condition: (s: any) => (s?.level || 1) >= 2, color: 'text-blue-400 bg-blue-500/10 border-blue-500/20' },
        { id: 'pro', name: 'Pro User', description: 'Complete 50 Tasks', icon: <CheckIcon size={24} />, condition: () => stats.completed >= 50, color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' },
        { id: 'streak', name: 'On Fire', description: '3 Day Streak', icon: <Zap size={24} className="fill-current" />, condition: (s: any) => (s?.streak || 0) >= 3, color: 'text-orange-400 bg-orange-500/10 border-orange-500/20' },
        { id: 'expert', name: 'Task Master', description: 'Reach Level 10', icon: <AwardIcon size={24} />, condition: (s: any) => (s?.level || 1) >= 10, color: 'text-purple-400 bg-purple-500/10 border-purple-500/20' },
        { id: 'dedicated', name: 'Dedicated', description: '1000 XP Collected', icon: <TargetIcon size={24} />, condition: (s: any) => (s?.xp || 0) >= 1000, color: 'text-red-500 bg-red-500/10 border-red-500/20' },
        { id: 'early', name: 'Early Adopter', description: 'Join the platform', icon: <RocketIcon size={24} />, condition: () => true, color: 'text-amber-400 bg-amber-500/10 border-amber-500/20' },
    ];

    if (!user) return null;

    const currentLevelProgress = (userStats?.xp || 0) % 100;

    return (
        <div className="animate-fade-in w-full max-w-7xl mx-auto p-4 md:p-8 pb-32">

            {/* Header / Hero Section */}
            <div className="relative mb-8">
                {/* Background Decor */}
                <div className="absolute inset-0 bg-gradient-to-r from-orange-400 to-amber-500 rounded-[2.5rem] transform -rotate-1 opacity-20 blur-xl"></div>

                <div className="relative bg-white rounded-[2.5rem] p-8 md:p-12 shadow-2xl shadow-orange-500/10 border border-white/50 overflow-hidden group">
                    {/* Holographic Overlay */}
                    <div className="absolute inset-0 opacity-0 group-hover:opacity-20 transition-opacity duration-700 bg-[linear-gradient(135deg,transparent_25%,rgba(99,102,241,0.4)_50%,transparent_75%)] bg-[length:250%_250%] animate-shimmer pointer-events-none z-10 mix-blend-overlay"></div>

                    {/* Decorative Circles */}
                    <div className="absolute top-0 right-0 w-96 h-96 bg-orange-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
                    <div className="absolute bottom-0 left-0 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/3"></div>

                    <div className="relative z-10 flex flex-col md:flex-row items-center gap-10">
                        {/* Avatar */}
                        <div className="relative group">
                            <div className="absolute inset-0 bg-gradient-to-br from-orange-400 to-amber-500 rounded-full blur opacity-40 group-hover:opacity-60 transition-opacity duration-500"></div>
                            <div className="relative w-40 h-40 rounded-full p-1.5 bg-white ring-4 ring-orange-50 shadow-xl overflow-hidden">
                                {user.photoURL ? (
                                    <img src={user.photoURL} alt="Profile" className="w-full h-full rounded-full object-cover transition-transform duration-700 group-hover:scale-110" />
                                ) : (
                                    <div className="w-full h-full bg-slate-50 flex items-center justify-center text-6xl font-black text-orange-500">
                                        {user.displayName?.charAt(0) || 'U'}
                                    </div>
                                )}
                            </div>
                            <div className="absolute bottom-2 right-2 bg-emerald-500 w-8 h-8 rounded-full border-[3px] border-white shadow-lg animate-pulse"></div>
                        </div>

                        {/* User Info */}
                        <div className="flex-1 text-center md:text-left space-y-3">
                            <div>
                                {isEditing ? (
                                    <div className="flex items-center gap-2">
                                        <input
                                            type="text"
                                            value={newName}
                                            onChange={(e) => setNewName(e.target.value)}
                                            className="text-4xl md:text-5xl font-black text-slate-800 tracking-tight bg-transparent border-b-2 border-orange-200 focus:border-orange-500 focus:outline-none w-full max-w-md"
                                        />
                                        <button onClick={handleUpdateProfile} className="bg-emerald-500 text-white p-2 rounded-lg hover:bg-emerald-600"><CheckIcon size={24} /></button>
                                        <button onClick={() => setIsEditing(false)} className="bg-slate-200 text-slate-500 p-2 rounded-lg hover:bg-slate-300">X</button>
                                    </div>
                                ) : (
                                    <h1 onClick={() => { setIsEditing(true); setNewName(user.displayName || ''); }} className="text-4xl md:text-5xl font-black text-slate-800 tracking-tight cursor-pointer hover:text-orange-500 transition-colors" title="Click to edit">
                                        {user.displayName || 'User'}
                                    </h1>
                                )}
                                <p className="text-lg text-slate-500 font-medium flex items-center justify-center md:justify-start gap-2 mt-2">
                                    <MailIcon size={16} /> {user.email}
                                </p>
                            </div>

                            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 pt-2">
                                <div className="px-5 py-2.5 rounded-2xl bg-orange-50 text-orange-600 font-bold text-sm border border-orange-100 flex items-center gap-2">
                                    <ShieldIcon size={16} /> Pro Member
                                </div>
                                <div className="px-5 py-2.5 rounded-2xl bg-slate-50 text-slate-600 font-bold text-sm border border-slate-100 flex items-center gap-2">
                                    <RocketIcon size={16} /> Joined {user.metadata.creationTime ? new Date(user.metadata.creationTime).getFullYear() : new Date().getFullYear()}
                                </div>
                            </div>
                        </div>

                        {/* Quick Actions */}
                        <div className="flex flex-col gap-3 min-w-[200px]">
                            <button
                                onClick={logout}
                                className="w-full py-4 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold transition-all shadow-lg shadow-slate-900/20 active:scale-95 flex items-center justify-center gap-2"
                            >
                                <ShieldIcon size={18} /> Sign Out
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Tabs Navigation */}
            <div className="flex justify-center mb-8">
                <div className="bg-white/80 backdrop-blur-md p-1.5 rounded-2xl border border-slate-200 inline-flex shadow-sm">
                    {(['overview', 'tasks', 'activity'] as const).map(tab => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all capitalize ${activeTab === tab
                                ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/20'
                                : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
                                }`}
                        >
                            {tab}
                        </button>
                    ))}
                </div>
            </div>

            {/* Content Areas */}
            {activeTab === 'overview' && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-fade-in-up">
                    {/* Left Col: Main Stats (Level & Visuals) */}
                    <div className="space-y-8">
                        {/* Level Card */}
                        <div className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-xl shadow-slate-200/50 relative overflow-hidden group">
                            <div className="absolute inset-0 bg-gradient-to-br from-orange-500/5 to-amber-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

                            <div className="flex items-center justify-between mb-8">
                                <div>
                                    <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Current Level</p>
                                    <h2 className="text-4xl font-black text-slate-800 mt-1">Level {userStats?.level || 1}</h2>
                                </div>
                                <div className="w-16 h-16 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center shadow-inner">
                                    <AwardIcon size={32} />
                                </div>
                            </div>

                            <div className="relative pt-4">
                                <div className="flex justify-between text-xs font-bold text-slate-500 mb-2">
                                    <span>{currentLevelProgress}% to next level</span>
                                    <span>{userStats?.xp || 0} XP</span>
                                </div>
                                <div className="h-4 bg-slate-100 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-gradient-to-r from-orange-500 to-amber-600 shadow-[0_0_20px_rgba(249,115,22,0.3)] transition-all duration-1000 relative"
                                        style={{ width: `${currentLevelProgress}%` }}
                                    >
                                        <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Streak & Stats Grid */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-lg shadow-orange-500/5 text-center group hover:-translate-y-1 transition-transform">
                                <div className="mx-auto w-12 h-12 bg-orange-100 text-orange-500 rounded-2xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                                    <Zap size={24} className="fill-current" />
                                </div>
                                <h3 className="text-3xl font-black text-slate-800">{userStats?.streak || 0}</h3>
                                <p className="text-xs font-bold text-slate-400 uppercase tracking-wide">Day Streak</p>
                            </div>
                            <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-lg shadow-emerald-500/5 text-center group hover:-translate-y-1 transition-transform">
                                <div className="mx-auto w-12 h-12 bg-emerald-100 text-emerald-500 rounded-2xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                                    <CheckIcon size={24} />
                                </div>
                                <h3 className="text-3xl font-black text-slate-800">{stats.completed}</h3>
                                <p className="text-xs font-bold text-slate-400 uppercase tracking-wide">Completed</p>
                            </div>
                        </div>
                    </div>

                    {/* Right Col: Badges & Detailed Stats */}
                    <div className="lg:col-span-2 space-y-8">

                        {/* Badges Section */}
                        <div className="bg-white rounded-[2.5rem] p-8 md:p-10 border border-slate-100 shadow-xl shadow-slate-200/50">
                            <div className="flex items-center justify-between mb-8">
                                <h3 className="text-2xl font-black text-slate-800 flex items-center gap-3">
                                    <Star className="text-amber-400 fill-current" /> Achievements
                                </h3>
                                <span className="px-4 py-1.5 rounded-full bg-slate-100 text-slate-600 text-xs font-bold">
                                    {badges.filter(b => b.condition(userStats)).length} / {badges.length} Unlocked
                                </span>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                                {badges.map(badge => {
                                    const isUnlocked = badge.condition(userStats);
                                    return (
                                        <div
                                            key={badge.id}
                                            className={`
                                                relative p-5 rounded-3xl border-2 transition-all duration-300 group overflow-hidden
                                                ${isUnlocked
                                                    ? 'bg-white border-slate-100 hover:border-orange-200 hover:shadow-xl hover:shadow-orange-500/10'
                                                    : 'bg-slate-50/50 border-transparent opacity-60 grayscale'
                                                }
                                            `}
                                        >
                                            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-4 transition-transform duration-500 group-hover:scale-110 ${isUnlocked ? badge.color : 'bg-slate-200 text-slate-400'}`}>
                                                {badge.icon}
                                            </div>

                                            <h4 className="text-lg font-black text-slate-800 mb-1 leading-tight">{badge.name}</h4>
                                            <p className="text-xs font-medium text-slate-500 leading-relaxed">{badge.description}</p>

                                            {!isUnlocked && (
                                                <div className="absolute inset-0 z-10 bg-slate-50/10 backdrop-blur-[2px] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                                    <div className="bg-white px-3 py-1.5 rounded-lg shadow-sm font-bold text-[10px] text-slate-400 uppercase tracking-widest border border-slate-200">
                                                        Locked
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'tasks' && (
                <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl overflow-hidden animate-fade-in-up">
                    <div className="p-8 border-b border-slate-100 bg-slate-50/30">
                        <h3 className="text-2xl font-black text-slate-800">My Tasks</h3>
                        <p className="text-slate-500">History of all your tasks and their status.</p>
                    </div>
                    {loadingData ? (
                        <div className="flex items-center justify-center p-12">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-slate-50 text-xs font-bold text-slate-500 uppercase tracking-wider">
                                    <tr>
                                        <th className="p-6">Task</th>
                                        <th className="p-6">Status</th>
                                        <th className="p-6">Created</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {tasks.length === 0 ? (
                                        <tr><td colSpan={3} className="p-12 text-center text-slate-400 font-medium">No tasks found. Time to create some!</td></tr>
                                    ) : (
                                        tasks.map(task => (
                                            <tr key={task.id} className="hover:bg-slate-50/50 transition-colors">
                                                <td className="p-6 font-medium text-slate-700">{task.text}</td>
                                                <td className="p-6">
                                                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide ${task.completed ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-500'}`}>
                                                        {task.completed ? 'Done' : 'Pending'}
                                                    </span>
                                                </td>
                                                <td className="p-6 text-xs text-slate-500 font-mono">{formatDate(task.createdAt)}</td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}

            {activeTab === 'activity' && (
                <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl overflow-hidden animate-fade-in-up">
                    <div className="p-8 border-b border-slate-100 bg-slate-50/30">
                        <h3 className="text-2xl font-black text-slate-800">Activity Log</h3>
                        <p className="text-slate-500">Your recent actions and achievements.</p>
                    </div>
                    {loadingData ? (
                        <div className="flex items-center justify-center p-12">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
                        </div>
                    ) : (
                        <div className="p-6 space-y-2">
                            {activities.length === 0 ? (
                                <div className="text-center text-slate-400 py-12 font-medium">No recent activity logged.</div>
                            ) : (
                                activities.map(log => (
                                    <div key={log.id} className="flex gap-4 p-4 hover:bg-slate-50 rounded-2xl transition-colors border border-transparent hover:border-slate-100">
                                        <div className={`mt-1 p-3 rounded-2xl h-fit shadow-sm ${log.type === 'LOGIN' ? 'bg-blue-100 text-blue-600' :
                                            log.type === 'TASK_COMPLETE' ? 'bg-emerald-100 text-emerald-600' :
                                                log.type === 'TASK_CREATE' ? 'bg-amber-100 text-amber-600' :
                                                    log.type === 'CHALLENGE_PROGRESS' ? 'bg-purple-100 text-purple-600' :
                                                        'bg-slate-100 text-slate-500'
                                            }`}>
                                            <ActivityIcon size={18} />
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2 mb-1">
                                                <span className="text-[10px] font-black bg-slate-100 text-slate-600 px-2 py-0.5 rounded uppercase tracking-wider">{log.type}</span>
                                                <span className="text-xs text-slate-400 font-medium">{formatDate(log.timestamp)}</span>
                                            </div>
                                            <p className="text-sm text-slate-700 font-bold">{log.description}</p>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    )}
                </div>
            )}

        </div>
    );
};

export default Profile;
