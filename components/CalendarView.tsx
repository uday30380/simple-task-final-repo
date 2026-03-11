import React, { useState, useEffect, useMemo } from 'react';
import { db } from '../utils/firebase';
import { collection, query, where, onSnapshot, addDoc, updateDoc, deleteDoc, doc } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import { Task } from '../types';
import { ChevronRightIcon, XIcon, PlusIcon, CheckIcon, TrashIcon, ClockIcon } from './Icons';

const CalendarView: React.FC = () => {
    const { user } = useAuth();
    const [tasks, setTasks] = useState<Task[]>([]);
    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState<Date | null>(null);
    const [newTaskText, setNewTaskText] = useState('');

    useEffect(() => {
        if (!user) return;
        const q = query(collection(db, 'tasks'), where('userId', '==', user.uid));
        const unsubscribe = onSnapshot(q, (snapshot) => {
            setTasks(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Task)));
        });
        return () => unsubscribe();
    }, [user]);

    const daysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
    const firstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

    const calendarDays = useMemo(() => {
        const totalDays = daysInMonth(year, month);
        const firstDayIndex = firstDayOfMonth(year, month); // 0 = Sunday
        const daysArray = [];

        // Previous month days
        const prevMonthYear = month === 0 ? year - 1 : year;
        const prevMonth = month === 0 ? 11 : month - 1;
        const prevMonthTotalDays = daysInMonth(prevMonthYear, prevMonth);

        for (let i = firstDayIndex - 1; i >= 0; i--) {
            daysArray.push({
                day: prevMonthTotalDays - i,
                isCurrentMonth: false,
                date: new Date(prevMonthYear, prevMonth, prevMonthTotalDays - i),
                key: `prev-${prevMonthTotalDays - i}`
            });
        }

        // Current month days
        for (let i = 1; i <= totalDays; i++) {
            daysArray.push({
                day: i,
                isCurrentMonth: true,
                date: new Date(year, month, i),
                key: `curr-${i}`
            });
        }

        // Next month days
        const remainingCells = 42 - daysArray.length; // 6 rows * 7 cols
        const nextMonthYear = month === 11 ? year + 1 : year;
        const nextMonth = month === 11 ? 0 : month + 1;

        for (let i = 1; i <= remainingCells; i++) {
            daysArray.push({
                day: i,
                isCurrentMonth: false,
                date: new Date(nextMonthYear, nextMonth, i),
                key: `next-${i}`
            });
        }

        return daysArray;
    }, [year, month]);

    const handlePrevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
    const handleNextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

    const addTaskForDate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newTaskText.trim() || !user || !selectedDate) return;

        try {
            // Set time to noon to avoid timezone edge cases for now
            const dueDate = new Date(selectedDate);
            dueDate.setHours(12, 0, 0, 0);

            await addDoc(collection(db, 'tasks'), {
                text: newTaskText.trim(),
                completed: false,
                createdAt: Date.now(),
                dueDate: dueDate.getTime(),
                priority: 'medium',
                categoryId: 'Personal',
                recurrence: null,
                attachments: [],
                userId: user.uid
            });
            setNewTaskText('');
        } catch (error) {
            console.error("Error adding task:", error);
        }
    };

    const toggleTask = async (task: Task) => {
        try {
            await updateDoc(doc(db, 'tasks', task.id), { completed: !task.completed });
        } catch (err) { console.error(err); }
    };

    const deleteTask = async (taskId: string) => {
        try {
            await deleteDoc(doc(db, 'tasks', taskId));
        } catch (err) { console.error(err); }
    };

    const getTasksForDay = (date: Date) => {
        return tasks.filter(task => {
            if (!task.dueDate) return false;
            const taskDate = typeof task.dueDate === 'object' && task.dueDate !== null && 'seconds' in task.dueDate
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                ? new Date((task.dueDate as any).seconds * 1000)
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                : new Date(task.dueDate as any);
            return taskDate.getDate() === date.getDate() &&
                taskDate.getMonth() === date.getMonth() &&
                taskDate.getFullYear() === date.getFullYear();
        });
    };

    const isToday = (date: Date) => {
        const today = new Date();
        return date.getDate() === today.getDate() &&
            date.getMonth() === today.getMonth() &&
            date.getFullYear() === today.getFullYear();
    };

    const handleDayClick = (date: Date) => {
        setSelectedDate(date);
    };

    return (
        <div className="animate-fade-in w-full max-w-[1440px] mx-auto p-2 sm:p-4 md:p-8 flex-1 flex flex-col relative z-0 h-[85vh] sm:h-auto">
            {/* Ambient Background */}
            <div className="absolute top-0 right-1/4 w-96 h-96 bg-theme-primary/5 blur-[150px] rounded-full pointer-events-none -z-10 animate-pulse-slow"></div>
            <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-purple-500/5 blur-[150px] rounded-full pointer-events-none -z-10 animate-pulse-slow"></div>

            {/* Header */}
            <div className="flex flex-col sm:flex-row items-center justify-between mb-4 sm:mb-8 gap-4">
                <div className="text-center sm:text-left">
                    <h2 className="text-3xl sm:text-4xl font-black text-slate-800 tracking-tight mb-1 sm:mb-2">
                        Schedule <span className="text-transparent bg-clip-text bg-gradient-to-r from-theme-primary to-theme-accent">View</span>
                    </h2>
                    <p className="text-slate-500 font-medium text-sm sm:text-base">Plan your month ahead</p>
                </div>

                <div className="flex items-center gap-1 sm:gap-2 bg-white/80 backdrop-blur-md p-1 sm:p-1.5 rounded-2xl border border-white/50 shadow-lg shadow-indigo-500/5">
                    {/* Auto Schedule Button */}
                    <button
                        onClick={() => {
                            let minTasks = Infinity;
                            let bestDate = new Date();

                            // Basic logic to find a day with low tasks in current view
                            calendarDays.filter(d => d.isCurrentMonth).forEach(d => {
                                const count = getTasksForDay(d.date).length;
                                if (count < minTasks) {
                                    minTasks = count;
                                    bestDate = d.date;
                                }
                            });

                            const dateStr = bestDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
                            alert(`✨ Magic Suggestion:\n\n${dateStr} looks completely free! It's the perfect day for a "Deep Work" session or to catch up on your goals. 🎯`);
                        }}
                        className="p-2 sm:p-3 bg-gradient-to-r from-amber-400 to-orange-500 rounded-xl text-white shadow-lg shadow-orange-500/30 hover:scale-105 transition-transform group"
                        title="Magic Auto-Schedule"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-sparkles"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275Z" /></svg>
                    </button>

                    <button onClick={handlePrevMonth} className="p-2 sm:p-3 hover:bg-slate-50 rounded-xl text-slate-400 hover:text-slate-800 transition-colors">
                        <ChevronRightIcon size={20} className="rotate-180" />
                    </button>
                    <span className="text-base sm:text-lg font-black text-slate-800 min-w-[120px] sm:min-w-[160px] text-center select-none tracking-tight">
                        {monthNames[month]} <span className="text-slate-400 font-medium">{year}</span>
                    </span>
                    <button onClick={handleNextMonth} className="p-2 sm:p-3 hover:bg-slate-50 rounded-xl text-slate-400 hover:text-slate-800 transition-colors">
                        <ChevronRightIcon size={20} />
                    </button>
                </div>
            </div>

            {/* Calendar Grid wrapper */}
            <div className="flex-1 overflow-hidden bg-white/40 backdrop-blur-3xl border border-white/60 rounded-2xl sm:rounded-[2.5rem] shadow-xl flex flex-col relative group/calendar min-h-[500px]">
                {/* Decorative glow */}
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-50/50 to-purple-50/50 opacity-0 group-hover/calendar:opacity-100 transition-opacity duration-700 pointer-events-none"></div>

                {/* Days Header */}
                <div className="grid grid-cols-7 border-b border-indigo-50/50 bg-white/30 backdrop-blur-xl z-10 relative">
                    {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                        <div key={i} className="py-3 sm:py-5 text-center text-[10px] sm:text-xs font-black uppercase tracking-widest text-slate-400">
                            <span className="hidden sm:inline">{['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][i]}</span>
                            <span className="sm:hidden">{d}</span>
                        </div>
                    ))}
                </div>

                {/* Days Grid */}
                <div className="flex-1 grid grid-cols-7 grid-rows-6 bg-transparent z-10 relative">
                    {calendarDays.map((dayObj) => {
                        const dayTasks = getTasksForDay(dayObj.date);
                        const isCurrentDay = isToday(dayObj.date);

                        return (
                            <div
                                key={dayObj.key}
                                onClick={() => handleDayClick(dayObj.date)}
                                className={`
                                    group relative p-1 sm:p-3 border-r border-b border-indigo-50/30 flex flex-col gap-1 sm:gap-2 
                                    transition-all duration-300 hover:bg-white/60 cursor-pointer overflow-hidden
                                    ${isCurrentDay ? 'bg-indigo-50/20' : ''}
                                    ${!dayObj.isCurrentMonth ? 'bg-slate-50/30 text-slate-300 grayscale' : ''}
                                `}
                            >
                                {/* Hover Glow */}
                                <div className="absolute inset-0 bg-gradient-to-br from-theme-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

                                <div className="flex justify-center sm:justify-between items-center sm:items-start relative z-10">
                                    <span className={`
                                        w-6 h-6 sm:w-8 sm:h-8 flex items-center justify-center rounded-lg sm:rounded-xl text-xs sm:text-sm font-bold transition-all
                                        ${isCurrentDay
                                            ? 'bg-theme-primary text-white shadow-lg shadow-theme-primary/30 scale-110'
                                            : dayObj.isCurrentMonth
                                                ? 'text-slate-400 group-hover:text-slate-800 group-hover:bg-white group-hover:shadow-sm'
                                                : 'text-slate-300'
                                        }
                                    `}>
                                        {dayObj.day}
                                    </span>
                                    {dayTasks.some(t => !t.completed) && (
                                        <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.4)] animate-pulse mb-1 sm:mb-0"></div>
                                    )}
                                </div>

                                {/* Task Dots / List for Mobile/Desktop */}
                                <div className="flex-1 flex flex-col gap-1 overflow-hidden mt-0 sm:mt-1 relative z-10">
                                    {/* Mobile: Just dots */}
                                    <div className="flex sm:hidden flex-wrap gap-0.5 justify-center content-start h-full">
                                        {dayTasks.slice(0, 4).map(task => (
                                            <div key={task.id} className={`w-1 h-1 rounded-full ${task.completed ? 'bg-slate-300' : task.priority === 'high' ? 'bg-rose-400' : 'bg-indigo-400'}`}></div>
                                        ))}
                                    </div>

                                    {/* Desktop: Text labels */}
                                    <div className="hidden sm:flex flex-col gap-1">
                                        {dayTasks.slice(0, 3).map((task) => (
                                            <div
                                                key={task.id}
                                                className={`
                                                    text-[10px] px-2 py-1.5 rounded-lg truncate font-bold border transition-all hover:scale-[1.02]
                                                    ${task.completed ? 'opacity-40 line-through bg-slate-100 border-transparent text-slate-400' :
                                                        task.priority === 'high' ? 'bg-rose-50 text-rose-500 border-rose-100/50' :
                                                            task.priority === 'medium' ? 'bg-amber-50 text-amber-500 border-amber-100/50' :
                                                                'bg-blue-50 text-blue-500 border-blue-100/50'}
                                                `}
                                                title={task.text}
                                            >
                                                {task.text}
                                            </div>
                                        ))}
                                        {dayTasks.length > 3 && (
                                            <div className="text-[10px] text-slate-400 font-bold px-1">+ {dayTasks.length - 3} more</div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Day Details Modal */}
            {selectedDate && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md animate-fade-in" onClick={() => setSelectedDate(null)}></div>
                    <div className="relative w-full max-w-lg bg-white/90 backdrop-blur-2xl border border-white/20 rounded-[40px] overflow-hidden shadow-2xl animate-enter-scale">

                        {/* Decoration */}
                        <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-br from-indigo-500/10 to-purple-500/10 pointer-events-none"></div>

                        {/* Header */}
                        <div className="flex items-center justify-between p-8 relative z-10">
                            <div>
                                <h3 className="text-3xl font-black text-slate-800 tracking-tight">
                                    {selectedDate.toLocaleDateString('en-US', { weekday: 'long' })}
                                </h3>
                                <p className="text-slate-500 text-lg font-medium">
                                    {selectedDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}
                                </p>
                            </div>
                            <button onClick={() => setSelectedDate(null)} className="group p-2 rounded-full hover:bg-slate-100 text-slate-400 hover:text-rose-500 transition-colors">
                                <XIcon size={28} className="transition-transform group-hover:rotate-90" />
                            </button>
                        </div>

                        {/* Task List */}
                        <div className="px-8 pb-4 max-h-[50vh] overflow-y-auto space-y-3 custom-scrollbar relative z-10">
                            {getTasksForDay(selectedDate).length > 0 ? (
                                getTasksForDay(selectedDate).map(task => (
                                    <div key={task.id} className="flex items-center gap-4 p-4 rounded-2xl bg-white border border-slate-100 shadow-sm group hover:border-theme-primary/30 hover:shadow-md hover:scale-[1.01] transition-all">
                                        <button
                                            onClick={() => toggleTask(task)}
                                            className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${task.completed ? 'bg-emerald-500 border-emerald-500 scale-110' : 'border-slate-300 hover:border-theme-primary'}`}
                                        >
                                            {task.completed && <CheckIcon size={14} className="text-white" />}
                                        </button>
                                        <div className="flex-1 min-w-0">
                                            <p className={`font-bold truncate text-base transition-all ${task.completed ? 'text-slate-400 line-through' : 'text-slate-700'}`}>{task.text}</p>
                                            <div className="flex items-center gap-2 mt-1">
                                                <span className={`w-2 h-2 rounded-full ${task.priority === 'high' ? 'bg-rose-500' : task.priority === 'medium' ? 'bg-amber-500' : 'bg-blue-500'}`}></span>
                                                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{task.categoryId}</span>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => deleteTask(task.id)}
                                            className="p-2 text-slate-300 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-all hover:bg-rose-50 rounded-xl"
                                        >
                                            <TrashIcon size={18} />
                                        </button>
                                    </div>
                                ))
                            ) : (
                                <div className="text-center py-12">
                                    <div className="w-20 h-20 bg-slate-50/80 rounded-3xl flex items-center justify-center mx-auto mb-4 text-slate-300 border border-slate-100">
                                        <ClockIcon size={40} />
                                    </div>
                                    <p className="text-slate-800 font-bold text-lg">No tasks here.</p>
                                    <p className="text-slate-400 text-sm">Enjoy your free time!</p>
                                </div>
                            )}
                        </div>

                        {/* Quick Add Footer */}
                        <div className="p-6 pt-2 bg-gradient-to-t from-white to-transparent relative z-10">
                            <form onSubmit={addTaskForDate} className="relative">
                                <input
                                    type="text"
                                    value={newTaskText}
                                    onChange={(e) => setNewTaskText(e.target.value)}
                                    placeholder="Add a new task..."
                                    className="w-full bg-slate-50 border-0 rounded-2xl py-4 pl-5 pr-14 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-4 focus:ring-theme-primary/10 transition-all font-medium"
                                />
                                <button
                                    type="submit"
                                    disabled={!newTaskText.trim()}
                                    className="absolute right-2 top-1/2 -translate-y-1/2 p-2.5 bg-slate-900 hover:bg-theme-primary text-white rounded-xl disabled:opacity-50 disabled:bg-slate-300 transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5"
                                >
                                    <PlusIcon size={20} />
                                </button>
                            </form>
                        </div>

                    </div>
                </div>
            )}
        </div>
    );
};

export default CalendarView;
