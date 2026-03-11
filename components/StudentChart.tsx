import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { db } from '../utils/firebase';
import { doc, onSnapshot, setDoc } from 'firebase/firestore';
import {
    Droplets, Moon, Apple, Footprints, Smile, Users, Star, Settings,
    Dumbbell, Ban, Pill, Brain, BookOpen, FileText, PenTool, Zap, Monitor, Calendar,
    Flower, Book, Heart, PhoneOff, Sun, Home, Trash2, Sunrise, PiggyBank,
    ChevronLeft, ChevronRight, Check
} from 'lucide-react';
import StudentChartStats from './StudentChartStats';
import WeeklyProgressChart from './WeeklyProgressChart';
import TaskPerformanceGrid from './TaskPerformanceGrid';
import TaskSelectionModal from './TaskSelectionModal';
import StudentChartRow from './StudentChartRow';

const HABITS = [
    // Health
    { id: 'water', label: 'Drank Water', icon: Droplets, color: 'text-blue-500', bg: 'bg-blue-50', category: 'Health' },
    { id: 'sleep', label: '8H Sleep', icon: Moon, color: 'text-indigo-500', bg: 'bg-indigo-50', category: 'Health' },
    { id: 'food', label: 'Healthy Food', icon: Apple, color: 'text-orange-500', bg: 'bg-orange-50', category: 'Health' },
    { id: 'steps', label: '10k Steps', icon: Footprints, color: 'text-emerald-500', bg: 'bg-emerald-50', category: 'Health' },
    { id: 'exercise', label: 'Exercise', icon: Dumbbell, color: 'text-red-500', bg: 'bg-red-50', category: 'Health' },
    { id: 'nosugar', label: 'No Sugar', icon: Ban, color: 'text-rose-500', bg: 'bg-rose-50', category: 'Health' },
    { id: 'vitamins', label: 'Vitamins', icon: Pill, color: 'text-green-500', bg: 'bg-green-50', category: 'Health' },

    // Study
    { id: 'deepwork', label: 'Deep Work', icon: Brain, color: 'text-purple-500', bg: 'bg-purple-50', category: 'Study' },
    { id: 'read', label: 'Read Book', icon: BookOpen, color: 'text-blue-600', bg: 'bg-blue-50', category: 'Study' },
    { id: 'review', label: 'Review Notes', icon: FileText, color: 'text-yellow-600', bg: 'bg-yellow-50', category: 'Study' },
    { id: 'homework', label: 'Homework', icon: PenTool, color: 'text-pink-500', bg: 'bg-pink-50', category: 'Study' },
    { id: 'newskill', label: 'New Skill', icon: Zap, color: 'text-amber-500', bg: 'bg-amber-50', category: 'Study' },
    { id: 'cleandesk', label: 'Clean Desk', icon: Monitor, color: 'text-slate-600', bg: 'bg-slate-100', category: 'Study' },
    { id: 'planday', label: 'Plan Day', icon: Calendar, color: 'text-indigo-600', bg: 'bg-indigo-50', category: 'Study' },

    // Wellbeing
    { id: 'meditate', label: 'Meditate', icon: Flower, color: 'text-teal-500', bg: 'bg-teal-50', category: 'Wellbeing' },
    { id: 'journal', label: 'Journal', icon: Book, color: 'text-amber-700', bg: 'bg-amber-50', category: 'Wellbeing' },
    { id: 'gratitude', label: 'Gratitude', icon: Heart, color: 'text-rose-400', bg: 'bg-rose-50', category: 'Wellbeing' },
    { id: 'digitaldetox', label: 'Digital Detox', icon: PhoneOff, color: 'text-slate-800', bg: 'bg-slate-200', category: 'Wellbeing' },
    { id: 'social', label: 'Social Time', icon: Users, color: 'text-yellow-500', bg: 'bg-yellow-50', category: 'Wellbeing' },
    { id: 'selfcare', label: 'Self Care', icon: Smile, color: 'text-cyan-500', bg: 'bg-cyan-50', category: 'Wellbeing' },
    { id: 'nature', label: 'Nature Walk', icon: Sun, color: 'text-orange-400', bg: 'bg-orange-50', category: 'Wellbeing' },

    // Routine
    { id: 'makebed', label: 'Make Bed', icon: Home, color: 'text-blue-400', bg: 'bg-blue-50', category: 'Routine' },
    { id: 'cleanroom', label: 'Clean Room', icon: Trash2, color: 'text-slate-500', bg: 'bg-slate-100', category: 'Routine' },
    { id: 'wakeearly', label: 'Wake Early', icon: Sunrise, color: 'text-orange-300', bg: 'bg-orange-50', category: 'Routine' },
    { id: 'savemoney', label: 'Save Money', icon: PiggyBank, color: 'text-emerald-600', bg: 'bg-emerald-50', category: 'Routine' },
];

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const habitColorMap: Record<string, string> = {
    water: '#3b82f6', sleep: '#6366f1', food: '#f97316', steps: '#10b981',
    exercise: '#ef4444', nosugar: '#f43f5e', vitamins: '#22c55e',
    deepwork: '#a855f7', read: '#2563eb', review: '#ca8a04', homework: '#ec4899',
    newskill: '#f59e0b', cleandesk: '#475569', planday: '#4f46e5',
    meditate: '#14b8a6', journal: '#b45309', gratitude: '#fb7185',
    digitaldetox: '#1e293b', social: '#eab308', selfcare: '#06b6d4', nature: '#fb923c',
    makebed: '#60a5fa', cleanroom: '#64748b', wakeearly: '#fbbf24', savemoney: '#059669',
};

const StudentChart: React.FC = () => {
    const { user } = useAuth();
    const [data, setData] = useState<Record<string, Record<string, boolean>>>({});
    const [loading, setLoading] = useState(true);
    const [displayTasks, setDisplayTasks] = useState<any[]>(HABITS);
    const [showTaskSelection, setShowTaskSelection] = useState(false);

    // Mobile View State
    const [selectedDayIndex, setSelectedDayIndex] = useState(new Date().getDay() === 0 ? 6 : new Date().getDay() - 1);
    const selectedDay = DAYS[selectedDayIndex];

    // Fetch Data
    useEffect(() => {
        if (!user) return;
        const ref = doc(db, 'users', user.uid, 'data', 'studentHealth');
        const unsub = onSnapshot(ref, (snap) => {
            if (snap.exists()) {
                const docData = snap.data();
                setData(docData.weeklyData || {});

                // Load Task Config
                if (docData.config) {
                    const { selectedIds, customTasks } = docData.config;
                    const selectedIdsList = selectedIds || [];
                    const standard = HABITS.filter(h => selectedIdsList.includes(h.id));
                    const custom = customTasks || [];
                    setDisplayTasks([...standard, ...custom]);
                }
            }
            setLoading(false);
        });
        return () => unsub();
    }, [user]);

    const toggleHabit = useCallback(async (day: string, habitId: string) => {
        if (!user) return;

        setData(prevData => {
            const currentDay = prevData[day] || {};
            const newVal = !currentDay[habitId];

            const newData = {
                ...prevData,
                [day]: {
                    ...currentDay,
                    [habitId]: newVal
                }
            };

            // Sync with Firebase in background
            setDoc(doc(db, 'users', user.uid, 'data', 'studentHealth'), {
                weeklyData: newData,
            }, { merge: true }).catch(err => {
                console.error("Error updating habit:", err);
            });

            return newData;
        });
    }, [user]);

    const handleTaskSelection = useCallback(async (selectedIds: string[], custom: any[]) => {
        const standard = HABITS.filter(h => selectedIds.includes(h.id));
        const newDisplayTasks = [...standard, ...custom];
        setDisplayTasks(newDisplayTasks);
        setShowTaskSelection(false);

        if (user) {
            await setDoc(doc(db, 'users', user.uid, 'data', 'studentHealth'), {
                config: { selectedIds, customTasks: custom }
            }, { merge: true });
        }
    }, [user]);

    // Calculate analytics data
    const analytics = useMemo(() => {
        if (displayTasks.length === 0) {
            return {
                weeklyData: [],
                taskPerformance: [],
                overallCompletion: 0,
                streak: 0,
                todayCompletion: 0,
                todayCompleted: 0,
                bestDay: { day: '-', percentage: 0 }
            };
        }

        const currentDayIndex = new Date().getDay();
        const todayIndex = currentDayIndex === 0 ? 6 : currentDayIndex - 1;
        const todayName = DAYS[todayIndex];

        const weeklyData = DAYS.map(day => {
            const completed = displayTasks.filter(task => data[day]?.[task.id]).length;
            const percentage = displayTasks.length > 0 ? (completed / displayTasks.length) * 100 : 0;
            return {
                day,
                completion: percentage,
                completed,
                total: displayTasks.length
            };
        });

        const totalPossible = displayTasks.length * 7;
        const totalCompleted = weeklyData.reduce((sum, day) => sum + day.completed, 0);
        const overallCompletion = totalPossible > 0 ? (totalCompleted / totalPossible) * 100 : 0;

        const taskPerformance = displayTasks.map(task => {
            const completed = DAYS.filter(day => data[day]?.[task.id]).length;
            const percentage = (completed / 7) * 100;
            return {
                ...task,
                completed,
                total: 7,
                percentage
            };
        });

        const todayData = weeklyData.find(d => d.day === todayName) || { completed: 0, completion: 0 };

        let streak = 0;
        for (let i = 0; i < 7; i++) {
            const dayIndex = (todayIndex - i + 7) % 7;
            const dayData = weeklyData[dayIndex];
            if (dayData.completion === 100) {
                streak++;
            } else {
                break;
            }
        }

        const bestDay = weeklyData.reduce((best, current) => {
            return current.completion > best.percentage
                ? { day: current.day, percentage: current.completion }
                : best;
        }, { day: weeklyData[0].day, percentage: weeklyData[0].completion });

        return {
            weeklyData,
            taskPerformance,
            overallCompletion,
            streak,
            todayCompletion: todayData.completion,
            todayCompleted: todayData.completed,
            bestDay
        };
    }, [displayTasks, data]);

    // Check for stable references to prevent modal re-renders
    const memoizedSelectedIds = useMemo(() => displayTasks.map(t => t.id), [displayTasks]);
    const memoizedCustomTasks = useMemo(() => displayTasks.filter(t => !HABITS.find(h => h.id === t.id)), [displayTasks]);

    if (loading) return <div className="flex justify-center p-12"><div className="w-8 h-8 border-4 border-theme-primary/20 border-t-theme-primary rounded-full animate-spin"></div></div>;

    return (
        <div className="min-h-screen bg-theme-light p-4 md:p-8 font-sans text-slate-800 animate-fade-in pb-20">

            <div className="max-w-7xl mx-auto bg-white/90 backdrop-blur-xl rounded-[2.5rem] shadow-2xl shadow-theme-primary/5 overflow-hidden border border-white/60">

                {/* Header */}
                <div className="bg-gradient-to-r from-theme-primary via-theme-accent to-orange-400 p-8 md:p-12 text-center relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-80 h-80 bg-white/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
                    <div className="absolute bottom-0 left-0 w-64 h-64 bg-yellow-300/20 blur-3xl rounded-full -translate-x-1/2 translate-y-1/2"></div>

                    <div className="relative z-10">
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex-1"></div>
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-white text-[10px] font-bold uppercase tracking-widest shadow-sm">
                                <Star size={12} fill="currentColor" /> Student Wellness Tracker
                            </div>
                            <div className="flex-1 flex justify-end gap-3">
                                <button
                                    onClick={async () => {
                                        if (window.confirm('Are you sure you want to clear all tasks? This will reset your view.')) {
                                            setDisplayTasks([]);
                                            if (user) {
                                                await setDoc(doc(db, 'users', user.uid, 'data', 'studentHealth'), {
                                                    config: { selectedIds: [], customTasks: [] }
                                                }, { merge: true });
                                            }
                                        }
                                    }}
                                    className="flex items-center gap-2 px-4 py-2 rounded-full bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 transition-all backdrop-blur-md border border-rose-500/10 shadow-sm hover:shadow-md group"
                                >
                                    <Trash2 size={16} className="group-hover:scale-110 transition-transform duration-300" />
                                    <span className="text-xs font-bold uppercase tracking-wider">Clear All</span>
                                </button>
                                <button
                                    onClick={() => {
                                        // Analyze user habits
                                        const habits = displayTasks.map(t => t.id);
                                        const missingHabits = HABITS.filter(h => !habits.includes(h.id));

                                        const tips = [
                                            "💧 Drinking water first thing in the morning boosts focus!",
                                            "😴 8H sleep is the ultimate productivity hack.",
                                            "🚶 10k steps a day keeps the stress away.",
                                            "🧘 Meditation helps you regain control of your attention.",
                                            "📵 A digital detox can reset your dopamine levels.",
                                            "🍎 Healthy snacks fuel your brain better than sugar.",
                                            "📝 Planning your day the night before saves morning mental energy."
                                        ];

                                        const randomTip = tips[Math.floor(Math.random() * tips.length)];
                                        const missingHabit = missingHabits.length > 0 ? missingHabits[Math.floor(Math.random() * missingHabits.length)] : null;

                                        let message = `💡 **Health Insight**:\n\n${randomTip}`;
                                        if (missingHabit) {
                                            message += `\n\nTry adding **${missingHabit.label}** to your routine for a boost!`;
                                        }

                                        alert(message);
                                    }}
                                    className="flex items-center gap-2 px-4 py-2 rounded-full bg-theme-primary/10 hover:bg-theme-primary/20 text-theme-primary transition-all backdrop-blur-md border border-theme-primary/10 shadow-sm hover:shadow-md group"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-sparkles"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275Z" /></svg>
                                    <span className="text-xs font-bold uppercase tracking-wider">Insight</span>
                                </button>
                                <button
                                    onClick={() => setShowTaskSelection(true)}
                                    className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-all backdrop-blur-md border border-white/10 shadow-sm hover:shadow-md group"
                                >
                                    <Settings size={16} className="group-hover:rotate-90 transition-transform duration-500" />
                                    <span className="text-xs font-bold uppercase tracking-wider">Customize Tasks</span>
                                </button>
                            </div>
                        </div>
                        <h1 className="text-3xl md:text-5xl font-black text-white tracking-tight mb-3 drop-shadow-sm">
                            Weekly Health Tracker
                        </h1>
                        <p className="text-white/90 text-lg font-bold">Build healthy habits, one checkmark at a time.</p>
                    </div>
                </div>

                {/* Analytics Section */}
                <div className="p-6 md:p-8 space-y-6">
                    {/* Statistics Dashboard */}
                    {displayTasks.length > 0 && (
                        <StudentChartStats
                            totalTasks={displayTasks.length}
                            overallCompletion={analytics.overallCompletion}
                            streak={analytics.streak}
                            todayCompletion={analytics.todayCompletion}
                            todayCompleted={analytics.todayCompleted}
                            bestDay={analytics.bestDay}
                        />
                    )}

                    {/* Weekly Progress Chart */}
                    {displayTasks.length > 0 && analytics.weeklyData.length > 0 && (
                        <WeeklyProgressChart weeklyData={analytics.weeklyData} />
                    )}
                </div>

                {/* Mobile Day Selector & Task List */}
                <div className="md:hidden space-y-6">
                    {/* Day Selector */}
                    <div className="flex items-center justify-between bg-white/80 backdrop-blur-md p-2 rounded-2xl border border-white/50 shadow-sm mx-4">
                        <button
                            onClick={() => setSelectedDayIndex(prev => (prev === 0 ? 6 : prev - 1))}
                            className="p-2 rounded-xl hover:bg-slate-100 text-slate-500 transition-colors"
                        >
                            <ChevronLeft size={20} />
                        </button>
                        <div className="text-center">
                            <h3 className="text-lg font-black text-slate-800 uppercase tracking-wider">{selectedDay}</h3>
                            <p className="text-xs font-bold text-slate-400">{
                                data[selectedDay]
                                    ? `${displayTasks.filter(t => data[selectedDay]?.[t.id]).length}/${displayTasks.length} Completed`
                                    : '0 Completed'
                            }</p>
                        </div>
                        <button
                            onClick={() => setSelectedDayIndex(prev => (prev === 6 ? 0 : prev + 1))}
                            className="p-2 rounded-xl hover:bg-slate-100 text-slate-500 transition-colors"
                        >
                            <ChevronRight size={20} />
                        </button>
                    </div>

                    {/* Mobile Task List */}
                    <div className="mx-4 space-y-3">
                        {displayTasks.map(task => {
                            const isCompleted = data[selectedDay]?.[task.id] || false;
                            const IconComponent = typeof task.icon === 'string' ? Star : task.icon; // Handle string icons from custom tasks

                            return (
                                <div
                                    key={task.id}
                                    onClick={() => toggleHabit(selectedDay, task.id)}
                                    className={`
                                        relative overflow-hidden p-4 rounded-2xl border transition-all duration-300 flex items-center gap-4 active:scale-95 cursor-pointer
                                        ${isCompleted
                                            ? 'bg-slate-800 border-slate-800 shadow-lg shadow-slate-800/20'
                                            : 'bg-white border-slate-100 shadow-sm'
                                        }
                                    `}
                                >
                                    {/* Icon Box */}
                                    <div className={`
                                        p-3 rounded-xl transition-colors
                                        ${isCompleted ? 'bg-white/20 text-white' : `${task.bg} ${task.color}`}
                                    `}>
                                        <IconComponent size={24} strokeWidth={isCompleted ? 3 : 2.5} />
                                    </div>

                                    {/* Text */}
                                    <div className="flex-1">
                                        <h4 className={`font-bold text-lg leading-none mb-1 ${isCompleted ? 'text-white' : 'text-slate-800'}`}>
                                            {task.label}
                                        </h4>
                                        <p className={`text-xs font-bold uppercase tracking-wider ${isCompleted ? 'text-white/60' : 'text-slate-400'}`}>
                                            {task.category || 'Custom'}
                                        </p>
                                    </div>

                                    {/* Checkbox Representation */}
                                    <div className={`
                                        w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all
                                        ${isCompleted
                                            ? 'bg-emerald-400 border-emerald-400 text-slate-900 scale-110'
                                            : 'border-slate-200 text-transparent'
                                        }
                                    `}>
                                        <Check size={16} strokeWidth={4} />
                                    </div>

                                    {/* Confetti/Particle Effect on Complete (Simple CSS implementation possible or just visual change) */}
                                    {isCompleted && (
                                        <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/10 to-transparent pointer-events-none" />
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Premium Table Container (Desktop Only) */}
                <div className="hidden md:block overflow-x-auto p-4 custom-scrollbar">
                    <div className="min-w-[800px] border-separate border-spacing-0 rounded-2xl overflow-hidden shadow-xl border border-white/40">
                        <table className="w-full">
                            <thead>
                                <tr className="bg-white/80 backdrop-blur-md">
                                    <th className="p-4 text-left w-32 sticky left-0 bg-white/95 backdrop-blur-md z-20 border-b border-r border-slate-100/50 shadow-[4px_0_24px_rgba(0,0,0,0.02)]">
                                        <span className="uppercase tracking-widest text-xs font-black text-slate-400">Day</span>
                                    </th>
                                    {displayTasks.map(h => {
                                        const IconComponent = typeof h.icon === 'string' ? Star : h.icon;
                                        return (
                                            <th key={h.id} className="p-4 text-center border-b border-slate-100 min-w-[100px]">
                                                <div className="flex flex-col items-center gap-2 group cursor-default">
                                                    <div className={`p-2 rounded-xl ${h.bg} ${h.color} transition-transform group-hover:scale-110 shadow-sm`}>
                                                        <IconComponent size={20} strokeWidth={2.5} />
                                                    </div>
                                                    <span className="text-[10px] font-bold text-slate-600 uppercase tracking-tight leading-tight max-w-[80px] truncate" title={h.label}>{h.label}</span>
                                                </div>
                                            </th>
                                        );
                                    })}
                                </tr>
                            </thead>
                            <tbody>
                                {DAYS.map((day, index) => (
                                    <StudentChartRow
                                        key={day}
                                        day={day}
                                        index={index}
                                        displayTasks={displayTasks}
                                        dayData={data[day] || {}}
                                        toggleHabit={toggleHabit}
                                        habitColorMap={habitColorMap}
                                    />
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Task Performance Grid */}
                {displayTasks.length > 0 && analytics.taskPerformance.length > 0 && (
                    <div className="p-6 md:p-8">
                        <TaskPerformanceGrid tasks={analytics.taskPerformance} />
                    </div>
                )}

                {/* Footer Golden Rule */}
                <div className="bg-gradient-to-br from-amber-50 to-orange-50 p-10 text-center border-t border-amber-100">
                    <div className="flex flex-col items-center gap-3 max-w-2xl mx-auto">
                        <div className="bg-white p-3 rounded-full text-amber-500 shadow-lg shadow-amber-500/20 mb-2">
                            <Star size={28} fill="currentColor" />
                        </div>
                        <h3 className="text-xl font-black text-slate-800 uppercase tracking-wide">Golden Rule for Students</h3>
                        <div className="flex flex-wrap justify-center items-center gap-3 text-lg font-bold text-slate-600 mt-2 bg-white/60 px-6 py-3 rounded-2xl border border-white/50 shadow-sm backdrop-blur-sm">
                            <span className="text-amber-600">Healthy Body</span>
                            <span className="text-slate-300">•</span>
                            <span className="text-amber-600">Sharp Mind</span>
                            <span className="text-slate-300">•</span>
                            <span className="text-amber-600">Better Marks</span>
                        </div>
                    </div>
                </div>

            </div>

            <TaskSelectionModal
                isOpen={showTaskSelection}
                onClose={() => setShowTaskSelection(false)}
                onSubmit={handleTaskSelection}
                recommendedTasks={HABITS}
                initialSelected={memoizedSelectedIds}
                initialCustomTasks={memoizedCustomTasks}
            />
        </div>
    );
};

export default StudentChart;
