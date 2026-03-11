import React, { useEffect, useState } from 'react';
import ActivityHeatmap from './ActivityHeatmap';
import { useAuth } from '../context/AuthContext';
import { db } from '../utils/firebase';
import { collection, query, where, getDocs, orderBy, limit } from 'firebase/firestore';
import { ZapIcon, QuoteIcon } from './Icons';
import { Task } from '../types';

const QUOTES = [
    { text: "It does not matter how slowly you go as long as you do not stop.", author: "Confucius" },
    { text: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
    { text: "Success is not final, failure is not fatal: It is the courage to continue that counts.", author: "Winston Churchill" },
    { text: "Believe you can and you're halfway there.", author: "Theodore Roosevelt" },
    { text: "Your time is limited, don't waste it living someone else's life.", author: "Steve Jobs" },
    { text: "Dream big and dare to fail.", author: "Norman Vaughan" },
    { text: "Action is the foundational key to all success.", author: "Pablo Picasso" },
];

const ActivityPage: React.FC = () => {
    const { user, userStats } = useAuth();
    const [taskCounts, setTaskCounts] = useState({ total: 0, completed: 0, inProgress: 0 });
    const [upcomingTasks, setUpcomingTasks] = useState<Task[]>([]);
    const [loading, setLoading] = useState(true);
    const [quote, setQuote] = useState(QUOTES[0]);

    useEffect(() => {
        // Random Quote
        setQuote(QUOTES[Math.floor(Math.random() * QUOTES.length)]);

        const fetchTaskStats = async () => {
            if (!user) {
                setLoading(false);
                return;
            }
            try {
                // 1. Fetch Counts
                const qStats = query(collection(db, 'tasks'), where('userId', '==', user.uid));
                const snapshotStats = await getDocs(qStats);
                let completed = 0;
                let inProgress = 0;

                snapshotStats.forEach(doc => {
                    const data = doc.data();
                    if (data.completed) completed++;
                    else inProgress++;
                });

                setTaskCounts({
                    total: snapshotStats.size,
                    completed,
                    inProgress
                });

                // 2. Fetch Upcoming Tasks
                const today = new Date().toISOString().split('T')[0]; // Simple YYYY-MM-DD comparison
                const qTasks = query(
                    collection(db, 'tasks'),
                    where('userId', '==', user.uid),
                    where('dueDate', '>=', today),
                    orderBy('dueDate', 'asc'),
                    limit(3)
                );
                const snapshotTasks = await getDocs(qTasks);
                const tasks = snapshotTasks.docs.map(doc => ({ id: doc.id, ...doc.data() } as Task));
                setUpcomingTasks(tasks);

            } catch (error: any) {
                console.error("Error fetching activity stats:", error);
                if (error.code === 'failed-precondition' || error.message.includes('index')) {
                    // This is likely a missing index error
                    console.warn("Missing Firestore Index! Please check the console for the creation link.");
                }
            } finally {
                setLoading(false);
            }
        };
        fetchTaskStats();
    }, [user]);

    const completionPercentage = taskCounts.total > 0
        ? Math.round((taskCounts.completed / taskCounts.total) * 100)
        : 0;


    if (loading) {
        return <div className="flex justify-center p-12"><div className="w-8 h-8 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin"></div></div>;
    }

    return (
        <div className="animate-fade-in w-full max-w-xl mx-auto space-y-5 pb-24 p-4">

            {/* Widget 1: Task Status */}
            <div className="bg-white rounded-[2rem] p-6 shadow-sm border border-slate-100 relative overflow-hidden">
                <h3 className="text-lg font-black text-slate-900 mb-6">Task Status</h3>

                <div className="flex items-center justify-between">
                    <div className="space-y-4 flex-1">
                        <div className="flex items-center gap-3">
                            <div className="w-2 h-2 rounded-full bg-orange-500"></div>
                            <span className="text-slate-500 font-bold text-sm">Completed</span>
                            <span className="text-slate-900 font-black ml-auto">{taskCounts.completed}</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="w-2 h-2 rounded-full bg-yellow-400"></div>
                            <span className="text-slate-500 font-bold text-sm">In Progress</span>
                            <span className="text-slate-900 font-black ml-auto">{taskCounts.inProgress}</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="w-2 h-2 rounded-full bg-slate-200"></div>
                            <span className="text-slate-500 font-bold text-sm">Total</span>
                            <span className="text-slate-900 font-black ml-auto">{taskCounts.total}</span>
                        </div>
                    </div>

                    {/* Donut Chart */}
                    <div className="relative w-32 h-32 ml-4 flex-shrink-0">
                        <svg viewBox="0 0 36 36" className="w-full h-full rotate-[-90deg]">
                            <path className="text-slate-100" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="4" />
                            <path
                                className="text-indigo-600 transition-all duration-1000 ease-out"
                                strokeDasharray={`${completionPercentage}, 100`}
                                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="4"
                                strokeLinecap="round"
                            />
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center">
                            <span className="text-2xl font-black text-slate-900">{completionPercentage}%</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Widget 2: Level & Activity */}
            <div className="bg-white rounded-[2rem] p-6 shadow-sm border border-slate-100 space-y-6">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-orange-50 rounded-2xl flex items-center justify-center text-orange-500 text-xl font-black">
                            {userStats?.level || 1}
                        </div>
                        <div>
                            <h3 className="text-lg font-black text-slate-900 leading-none">Level {userStats?.level || 1}</h3>
                            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Explorer</span>
                        </div>
                    </div>

                    <div className="flex items-center gap-1 bg-orange-50 text-orange-500 px-3 py-1.5 rounded-full text-xs font-black border border-orange-100">
                        <ZapIcon size={14} className="fill-current" />
                        {userStats?.streak || 0} DAY STREAK
                    </div>
                </div>

                <div className="space-y-2">
                    <div className="flex justify-between text-xs font-bold text-slate-400 uppercase">
                        <span>{userStats?.xp || 0} XP</span>
                        <span>{(userStats?.level || 1) * 100} XP</span>
                    </div>
                    <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                            className="h-full bg-gradient-to-r from-orange-400 to-amber-400 rounded-full"
                            style={{ width: `${(userStats?.xp || 0) % 100}%` }}
                        ></div>
                    </div>
                    <p className="text-right text-[10px] font-bold text-slate-400">
                        {100 - ((userStats?.xp || 0) % 100)} XP to next level
                    </p>
                </div>

                <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Activity Log</p>
                    <ActivityHeatmap />
                    <p className="text-[10px] text-slate-400 font-bold mt-2">Last 365 Days</p>
                </div>
            </div>

            {/* Widget 3: Daily Inspiration */}
            <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-slate-100 relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-6 opacity-[0.03] group-hover:opacity-10 transition-opacity">
                    <QuoteIcon size={100} />
                </div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">Daily Inspiration</p>
                <p className="text-lg font-black text-slate-800 leading-relaxed italic relative z-10">
                    "{quote.text}"
                </p>
                <p className="mt-3 text-sm font-bold text-orange-500">— {quote.author}</p>
            </div>

            {/* Widget 4: Calendar (Real Tasks) */}
            <div className="bg-white rounded-[2rem] p-6 shadow-sm border border-slate-100">
                <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-black text-slate-900">Upcoming Tasks</h3>
                    {upcomingTasks.length > 0 && <span className="text-xs font-bold text-orange-500">Next 3</span>}
                </div>

                <div className="space-y-3">
                    {upcomingTasks.length > 0 ? (
                        upcomingTasks.map(task => {
                            const taskDate = task.dueDate
                                ? (typeof task.dueDate === 'object' && task.dueDate !== null && 'seconds' in task.dueDate
                                    ? new Date((task.dueDate as { seconds: number }).seconds * 1000)
                                    : new Date(task.dueDate as string | number | Date))
                                : new Date();
                            const day = taskDate.getDate();
                            const month = taskDate.toLocaleString('en-US', { month: 'short' }).toUpperCase();
                            const time = taskDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

                            return (
                                <div key={task.id} className="flex items-center gap-4 p-3 bg-slate-50/50 rounded-2xl border border-slate-100 hover:bg-slate-50 transition-colors">
                                    <div className="w-12 h-12 bg-white rounded-xl border border-slate-200 flex flex-col items-center justify-center shadow-sm text-slate-900">
                                        <span className="text-sm font-black">{day}</span>
                                        <span className="text-[10px] font-bold text-slate-400 uppercase">{month}</span>
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-sm font-bold text-slate-800 line-clamp-1">{task.text}</p>
                                        <p className="text-xs font-bold text-slate-400">{time}</p>
                                    </div>
                                </div>
                            );
                        })
                    ) : (
                        <div className="text-center py-8 text-slate-400">
                            <p className="text-sm font-bold">No upcoming tasks</p>
                            <p className="text-xs">Enjoy your free time! 🎉</p>
                        </div>
                    )}
                </div>
            </div>

        </div>
    );
};

export default ActivityPage;
