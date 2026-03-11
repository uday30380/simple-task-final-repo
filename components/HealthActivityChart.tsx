import React, { useState, useEffect, useMemo } from 'react';
import confetti from 'canvas-confetti';
import {
    LineChart, Line, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
    XAxis, YAxis, Tooltip, ResponsiveContainer
} from 'recharts';
// import * as LucideIcons from 'lucide-react'; // REMOVED
import { iconMap } from '../utils/supportedIcons';
import {
    Activity, Calendar, RefreshCw, Star, Zap, Keyboard, Brain, Droplets, Smile, Lock, Flame
} from 'lucide-react';
import { useSound } from '../hooks/useSound';
import { db } from '../utils/firebase';
import { useAuth } from '../context/AuthContext';
import { collection, doc, onSnapshot, setDoc, updateDoc, increment } from 'firebase/firestore';

// --- Types ---
interface ActivityItem {
    id: string;
    label: string;
    xp: number;
    color: string;
    iconName: string;
    key: string;
}

interface WeeklyData {
    [day: string]: { [activityId: string]: boolean };
}

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const QUOTES = [
    "The only bad workout is the one that didn't happen.",
    "Health is the greatest gift.",
    "Discipline is doing what needs to be done, even if you don't want to.",
    "Your future is created by what you do today, not tomorrow.",
    "Don't wish for it. Work for it."
];

const MOODS = [
    { value: 'happy', icon: '😄', label: 'Happy' },
    { value: 'calm', icon: '😌', label: 'Calm' },
    { value: 'tired', icon: '😫', label: 'Tired' },
    { value: 'stressed', icon: '😓', label: 'Stressed' },
    { value: 'energetic', icon: '🤩', label: 'Energetic' },
];

// Helper for dynamic icons
const DynamicIcon = ({ name, className }: { name: string; className?: string }) => {
    // Use the map to find the icon, fallback to Activity if not found
    const Icon = iconMap[name] || Activity;
    return <Icon className={className} />;
};

const HealthActivityChart: React.FC = () => {
    const { user, userStats } = useAuth();
    const { play } = useSound();

    // --- State ---
    const [activities, setActivities] = useState<ActivityItem[]>([]);
    const [weeklyData, setWeeklyData] = useState<WeeklyData>({});
    const [loading, setLoading] = useState(true);

    const [activeTab, setActiveTab] = useState<'tracker' | 'analytics' | 'tools' | 'badges'>('tracker');
    const [selectedDay, setSelectedDay] = useState<string>(new Date().toLocaleDateString('en-US', { weekday: 'long' }));
    const [todayQuote, setTodayQuote] = useState(QUOTES[0]);

    // --- Effects ---

    // 1. Fetch Activities Definition
    useEffect(() => {
        const unsubscribe = onSnapshot(collection(db, 'healthActivities'), (snapshot) => {
            const data: ActivityItem[] = [];
            snapshot.forEach(doc => data.push({ id: doc.id, ...doc.data() } as ActivityItem));
            // Sort by key or label if needed
            data.sort((a, b) => (a.key || 'z').localeCompare(b.key || 'z'));
            setActivities(data);
            setLoading(false);
        }, (error) => {
            console.error("Error fetching health activities:", error);
            setLoading(false);
        });
        return () => unsubscribe();
    }, []);

    // 2. Fetch User's Weekly Data
    useEffect(() => {
        if (!user) return;
        const healthDocRef = doc(db, 'users', user.uid, 'data', 'healthTracker');

        const unsubscribe = onSnapshot(healthDocRef, (docSnap) => {
            if (docSnap.exists()) {
                const data = docSnap.data();
                setWeeklyData(data.weeklyData || {});
            } else {
                // Initialize if not exists
                setDoc(healthDocRef, { weeklyData: {}, bestStreak: 0, totalCompleted: 0 }, { merge: true });
            }
        });

        return () => unsubscribe();
    }, [user]);

    useEffect(() => {
        setTodayQuote(QUOTES[Math.floor(Math.random() * QUOTES.length)]);
    }, []);

    // --- Actions ---

    const toggleActivity = async (day: string, activityId: string) => {
        if (!user) return;

        const activity = activities.find(a => a.id === activityId);
        if (!activity) return;

        const dayData = weeklyData[day] || {};
        const isCompleted = !dayData[activityId];

        if (isCompleted) play('pop');
        else play('hover');

        try {
            const healthDocRef = doc(db, 'users', user.uid, 'data', 'healthTracker');
            const userRef = doc(db, 'users', user.uid);

            // 1. Update Weekly Data
            const newWeeklyData = {
                ...weeklyData,
                [day]: { ...dayData, [activityId]: isCompleted }
            };

            // Check for Perfect Day
            const completedCount = activities.filter(a => newWeeklyData[day]?.[a.id]).length;
            const isPerfect = completedCount === activities.length;

            if (isPerfect && isCompleted) {
                triggerConfetti();
                play('success');
            }

            // Update Firestore for Health Tracker
            await setDoc(healthDocRef, {
                weeklyData: newWeeklyData,
                totalCompleted: increment(isCompleted ? 1 : -1)
            }, { merge: true });

            // 2. Update Global User Stats (XP)
            if (isCompleted) {
                await updateDoc(userRef, {
                    xp: increment(activity.xp),
                });
            } else {
                await updateDoc(userRef, {
                    xp: increment(-activity.xp)
                });
            }

        } catch (error) {
            console.error("Error toggling activity:", error);
            play('delete');
        }
    };

    // 3. Keyboard Shortcuts
    useEffect(() => {
        const handleKeyPress = (e: KeyboardEvent) => {
            if (activeTab !== 'tracker') return;
            const key = e.key;
            const activity = activities.find(a => a.key === key);
            if (activity) {
                toggleActivity(selectedDay, activity.id);
            }
        };
        window.addEventListener('keydown', handleKeyPress);
        return () => window.removeEventListener('keydown', handleKeyPress);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeTab, selectedDay, activities, weeklyData]);
    // Removed toggleActivity dependence because it's now defined before and used in closure, 
    // but React lint might still want it if it's not stable. 
    // Since I moved the effect *after* the function, I can accidentally suppress or just include it.
    // If I include it, it runs every render because toggleActivity is not memoized.
    // I will NOT strictly memoize toggleActivity for now as it uses many state vars.
    // I will just move the Effect down.

    const triggerConfetti = () => {
        confetti({
            particleCount: 150,
            spread: 70,
            origin: { y: 0.6 },
            colors: ['#38bdf8', '#fb7185', '#34d399', '#facc15']
        });
    };

    const resetWeek = async () => {
        if (!user) return;
        if (confirm("Start a fresh week? This empties the chart.")) {
            play('delete');
            try {
                await updateDoc(doc(db, 'users', user.uid, 'data', 'healthTracker'), {
                    weeklyData: {}
                });
                confetti({ particleCount: 50, spread: 100, origin: { y: 1 } });
            } catch (e) { console.error(e) }
        }
    };

    const logMood = (mood: string) => {
        play('pop');
        alert(`Mood logged: ${mood}!`);
    };

    // --- Analytics Data Prep ---
    const chartData = useMemo(() => {
        return DAYS.map(day => {
            const dayData = weeklyData[day] || {};
            const completed = Object.keys(dayData).filter(k => dayData[k]).length;
            const total = activities.length || 1;
            const score = (completed / total) * 100;
            return { day: day.substring(0, 3), score, fullDate: day };
        });
    }, [weeklyData, activities]);

    const spiderData = useMemo(() => {
        const categories: Record<string, string[]> = {
            'Physical': [],
            'Diet': [],
            'Mental': [],
            'Habit': []
        };

        activities.forEach(act => {
            const l = act.label.toLowerCase();
            if (l.includes('sleep') || l.includes('run') || l.includes('gym') || l.includes('walk') || l.includes('activity')) categories['Physical'].push(act.id);
            else if (l.includes('water') || l.includes('food') || l.includes('eat') || l.includes('diet') || l.includes('fruit')) categories['Diet'].push(act.id);
            else if (l.includes('read') || l.includes('study') || l.includes('medi') || l.includes('focus') || l.includes('phone')) categories['Mental'].push(act.id);
            else categories['Habit'].push(act.id);
        });

        return Object.entries(categories).map(([cat, ids]) => {
            const totalPossible = ids.length * 7; // 7 days
            if (ids.length === 0) return { subject: cat, A: 0, fullMark: 100 };

            let actual = 0;
            ids.forEach(id => {
                DAYS.forEach(day => {
                    if (weeklyData[day]?.[id]) actual++;
                });
            });
            return { subject: cat, A: (actual / totalPossible) * 100 || 0, fullMark: 100 };
        });
    }, [weeklyData, activities]);

    // --- Render Helpers ---

    if (loading) {
        return <div className="flex items-center justify-center h-full text-slate-400 animate-pulse">Loading Your Health Hub...</div>;
    }

    if (activities.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-center text-slate-400 p-10">
                <Activity className="w-16 h-16 text-slate-600 mb-4" />
                <h2 className="text-xl font-bold text-white">No Activities Found</h2>
                <p className="max-w-md mt-2">Go to the Admin Dashboard to set up your health activities!</p>
            </div>
        );
    }

    const renderTracker = () => (
        <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-3xl p-6 shadow-2xl relative overflow-hidden animate-slide-up">
            <div className="absolute top-0 right-0 w-96 h-96 bg-sky-500/10 rounded-full blur-3xl -z-10" />
            <div className="absolute bottom-0 left-0 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl -z-10" />

            <div className="flex justify-between items-center mb-4 overflow-x-auto pb-2 gap-2">
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-sky-400" /> Weekly Tracker
                </h3>
                <div className="flex items-center gap-2">
                    <button onClick={resetWeek} className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 text-xs font-bold transition-all">
                        <RefreshCw className="w-3 h-3" /> Reset
                    </button>
                </div>
            </div>

            <div className="overflow-x-auto pb-2">
                <table className="w-full min-w-[1000px] border-collapse">
                    <thead>
                        <tr>
                            <th className="text-left p-4 text-slate-400 font-medium w-48 sticky left-0 bg-slate-900/95 backdrop-blur-md z-20 border-b border-slate-700">
                                Day \ Activity
                            </th>
                            {activities.map(act => (
                                <th key={act.id} className="p-4 text-center min-w-[100px] border-b border-slate-700/50">
                                    <div className="flex flex-col items-center gap-2 group cursor-help relative">
                                        <div className="p-2 rounded-xl bg-slate-800/50 group-hover:bg-slate-800 transition-colors" style={{ color: act.color }}>
                                            <DynamicIcon name={act.iconName} className="w-5 h-5" />
                                        </div>
                                        <span className="text-xs font-bold text-slate-300 max-w-[80px] leading-tight flex flex-col">
                                            {act.label}
                                        </span>
                                        <span className="absolute -top-2 right-0 text-[9px] bg-slate-700 text-slate-300 px-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                                            {act.key}
                                        </span>
                                    </div>
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {DAYS.map(day => {
                            const dayData = weeklyData[day] || {};
                            const isPerfect = activities.every(a => dayData[a.id]);

                            return (
                                <tr key={day}
                                    onClick={() => setSelectedDay(day)}
                                    className={`group hover:bg-white/5 transition-colors rounded-lg border-b border-white/5 ${selectedDay === day ? 'bg-white/[0.02]' : ''}`}
                                >
                                    <td className={`p-4 sticky left-0 z-10 border-r border-white/5 transition-colors ${selectedDay === day ? 'bg-indigo-900/20 backdrop-blur-md border-l-4 border-l-indigo-500' : 'bg-slate-900/90 backdrop-blur-sm'}`}>
                                        <div className="flex items-center gap-3">
                                            <div className={`p-1.5 rounded-lg ${selectedDay === day ? 'bg-indigo-500/20' : 'bg-slate-800/50'}`}>
                                                <Calendar className={`w-4 h-4 ${selectedDay === day ? 'text-indigo-400' : 'text-slate-500'}`} />
                                            </div>
                                            <div className="flex flex-col">
                                                <span className={`font-bold ${selectedDay === day ? 'text-indigo-300' : 'text-slate-300'}`}>
                                                    {day}
                                                </span>
                                                {isPerfect && (
                                                    <span className="text-[10px] text-amber-400 flex items-center gap-1 font-bold animate-pulse">
                                                        <Star className="w-2.5 h-2.5 fill-amber-400" /> Perfect!
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </td>

                                    {activities.map(act => {
                                        const isChecked = weeklyData[day]?.[act.id] || false;
                                        return (
                                            <td key={`${day}-${act.id}`} className="p-3 text-center">
                                                <button
                                                    onClick={(e) => { e.stopPropagation(); toggleActivity(day, act.id); }}
                                                    className={`
                                                    w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-300 mx-auto
                                                    ${isChecked
                                                            ? 'bg-gradient-to-br shadow-[0_0_15px_-3px_rgba(0,0,0,0.3)] scale-100 ring-2 ring-white/10'
                                                            : 'bg-slate-800/40 hover:bg-slate-800 scale-90 opacity-40 hover:opacity-100'}
                                                `}
                                                    style={isChecked ? { backgroundImage: `linear-gradient(135deg, ${act.color}40, ${act.color})` } : {}}
                                                    title={`${day}: ${act.label} (+${act.xp} XP)`}
                                                >
                                                    {isChecked && <Zap className="w-5 h-5 text-white/90 drop-shadow-sm animate-bounce-short" />}
                                                </button>
                                            </td>
                                        );
                                    })}
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            <div className="mt-4 flex justify-between items-center px-4 pt-4 border-t border-slate-800/50">
                <div className="flex items-center gap-4 text-xs text-slate-500">
                    <span className="flex items-center gap-1"><Keyboard className="w-3 h-3" /> Use keys as shown in column headers to toggle for {selectedDay}</span>
                </div>
            </div>
        </div>
    );

    const renderAnalytics = () => (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-fade-in">
            <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-3xl p-6 shadow-xl">
                <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                    <Activity className="w-5 h-5 text-sky-400" /> Weekly Performance
                </h3>
                <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={chartData}>
                            <XAxis dataKey="day" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                            <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} domain={[0, 100]} />
                            <Tooltip
                                contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '12px', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                                itemStyle={{ color: '#fff' }}
                            />
                            <Line type="monotone" dataKey="score" stroke="#38bdf8" strokeWidth={4} dot={{ r: 4, fill: '#38bdf8' }} activeDot={{ r: 8 }} />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </div>

            <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-3xl p-6 shadow-xl">
                <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                    <Brain className="w-5 h-5 text-purple-400" /> Health Balance
                </h3>
                <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <RadarChart cx="50%" cy="50%" outerRadius="80%" data={spiderData}>
                            <PolarGrid stroke="#334155" />
                            <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                            <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                            <Radar name="Balance" dataKey="A" stroke="#c084fc" fill="#c084fc" fillOpacity={0.5} />
                            <Tooltip />
                        </RadarChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );

    const renderTools = () => (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 animate-fade-in">
            <div className="bg-sky-500/10 border border-sky-500/20 rounded-2xl p-6 flex flex-col items-center text-center hover:scale-105 transition-transform group">
                <div className="p-3 bg-sky-500/20 rounded-full mb-3">
                    <Droplets className="w-8 h-8 text-sky-400" />
                </div>
                <h4 className="font-bold text-sky-100">Hydration Calc</h4>
                <button onClick={() => { const w = prompt("Weight in kg:"); if (w) alert(`Target: ${(parseInt(w) * 0.033).toFixed(1)} L`); }} className="mt-4 px-4 py-1.5 bg-sky-500 text-white text-xs font-bold rounded-lg hover:bg-sky-400">Calculate</button>
            </div>
            <div className="col-span-1 md:col-span-2 bg-orange-500/10 border border-orange-500/20 rounded-2xl p-6 flex flex-col items-center text-center">
                <h4 className="font-bold text-orange-100 mb-4 flex items-center gap-2">
                    <Smile className="w-5 h-5 text-orange-400" /> Mood Log
                </h4>
                <div className="flex gap-2 flex-wrap justify-center">
                    {MOODS.map(m => (
                        <button key={m.value} onClick={() => logMood(m.label)} className="p-2 hover:bg-orange-500/20 rounded-xl transition-colors">
                            <span className="text-2xl">{m.icon}</span>
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );

    // BADGES (Simplified for now - strictly using Global XP)
    const BADGES = [
        { id: 'newbie', name: 'Fresh Start', minXp: 0, icon: '🌱', desc: 'Started your journey' },
        { id: 'rookie', name: 'Momentum', minXp: 500, icon: '🚀', desc: '500 XP Earned' },
        { id: 'pro', name: 'Disciplined', minXp: 1500, icon: '🛡️', desc: '1500 XP Earned' },
        { id: 'elite', name: 'Health Guru', minXp: 3000, icon: '👑', desc: '3000 XP Earned' },
    ];

    const renderBadges = () => (
        <div className="animate-fade-in grid grid-cols-2 md:grid-cols-4 gap-4">
            {BADGES.map(badge => {
                const isUnlocked = (userStats?.xp || 0) >= badge.minXp;
                return (
                    <div key={badge.id} className={`p-4 rounded-2xl border flex flex-col items-center text-center ${isUnlocked ? 'bg-slate-800/80 border-slate-700' : 'bg-slate-900/50 border-slate-800 opacity-50 grayscale'}`}>
                        <div className="text-4xl mb-2">{badge.icon}</div>
                        <h4 className="font-bold text-white">{badge.name}</h4>
                        {!isUnlocked && <div className="mt-2 text-[10px] items-center gap-1 flex"><Lock className="w-3 h-3" /> {badge.minXp} XP</div>}
                    </div>
                );
            })}
        </div>
    );

    return (
        <div className="w-full h-full p-6 lg:p-10 flex flex-col gap-6 animate-fade-in overflow-y-auto pb-32">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                <div>
                    <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 uppercase tracking-wider">Health Hub</span>
                        <span className="text-xs font-bold px-2 py-0.5 rounded bg-amber-500/20 text-amber-400 flex items-center gap-1">
                            <Flame className="w-3 h-3" /> {userStats?.streak || 0} Day Streak
                        </span>
                    </div>
                    <h1 className="text-3xl md:text-4xl font-black text-white tracking-tight">
                        My <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-400 to-emerald-400">Healthy Habits</span>
                    </h1>
                </div>

                <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-4 flex items-center gap-4 w-full md:w-auto min-w-[280px] shadow-xl backdrop-blur-sm">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center font-black text-xl text-white">
                        {userStats?.level || 1}
                    </div>
                    <div className="flex-1">
                        <div className="flex justify-between text-xs font-bold text-slate-400 mb-1">
                            <span>Level {userStats?.level || 1}</span>
                            <span>{userStats?.xp || 0} XP</span>
                        </div>
                        <div className="w-full h-2 bg-slate-700 rounded-full overflow-hidden">
                            <div className="h-full bg-gradient-to-r from-indigo-500 to-purple-500" style={{ width: `${Math.min(((userStats?.xp || 0) % 1000) / 10, 100)}%` }}></div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="w-full bg-gradient-to-r from-violet-900/40 to-indigo-900/40 border border-indigo-500/20 rounded-xl p-4 flex items-center justify-center text-center">
                <p className="text-indigo-200 font-medium italic">"{todayQuote}"</p>
            </div>

            <div className="flex gap-2 border-b border-slate-800 pb-1 overflow-x-auto scrollbar-hide">
                {[
                    { id: 'tracker', label: 'Tracker', icon: 'Calendar' },
                    { id: 'analytics', label: 'Analytics', icon: 'Activity' },
                    { id: 'tools', label: 'Tools', icon: 'Zap' },
                    { id: 'badges', label: 'Badges', icon: 'Medal' }
                ].map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => { setActiveTab(tab.id as any); play('hover'); }}
                        className={`flex items-center gap-2 px-6 py-3 rounded-t-xl font-bold transition-all whitespace-nowrap ${activeTab === tab.id
                            ? 'bg-slate-800 text-white border-t border-x border-slate-700 mb-[-1px] z-10'
                            : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800/30'
                            }`}
                    >
                        <DynamicIcon name={tab.icon} className="w-4 h-4" /> {tab.label}
                    </button>
                ))}
            </div>

            <div className="min-h-[500px]">
                {activeTab === 'tracker' && renderTracker()}
                {activeTab === 'analytics' && renderAnalytics()}
                {activeTab === 'tools' && renderTools()}
                {activeTab === 'badges' && renderBadges()}
            </div>
        </div>
    );
};

export default HealthActivityChart;
