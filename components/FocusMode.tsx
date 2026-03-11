import React, { useState, useEffect, useRef } from 'react';
import { db } from '../utils/firebase';
import { collection, query, where, onSnapshot, doc, updateDoc } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import { Task } from '../types';
import { PlayIcon, PauseIcon, CheckIcon, XIcon, TargetIcon, ChevronDownIcon, MaximizeIcon, MinimizeIcon, CoffeeIcon, ZapIcon, EditIcon, HeadphonesIcon, CloudRainIcon, WavesIcon, StarIcon, EyeOffIcon, EyeIcon } from './Icons';
import { useSound } from '../hooks/useSound';
import { useAmbient } from '../hooks/useAmbient';
import confetti from 'canvas-confetti';

type TimerMode = 'focus' | 'shortBreak' | 'longBreak' | 'custom';

const FocusMode: React.FC = () => {
    const { user, userRole } = useAuth();
    const { play } = useSound();
    const { play: playAmbient, type: ambientType, setVolume: setAmbientVolume, volume: ambientVolume } = useAmbient();

    const [tasks, setTasks] = useState<Task[]>([]);
    const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);

    // UI State
    const [isTaskDropdownOpen, setIsTaskDropdownOpen] = useState(false);
    const [isSoundMenuOpen, setIsSoundMenuOpen] = useState(false);
    const [zenMode, setZenMode] = useState(false); // Zen Mode State

    // Timer State
    const [isActive, setIsActive] = useState(false);
    const [mode, setMode] = useState<TimerMode>('focus');
    const [timeLeft, setTimeLeft] = useState(25 * 60);
    const [duration, setDuration] = useState(25 * 60);
    const [customMinutes, setCustomMinutes] = useState<string>("45");

    const [isFullscreen, setIsFullscreen] = useState(false);

    const timerRef = useRef<number | null>(null);

    // Initial load of incomplete tasks
    useEffect(() => {
        if (!user) return;
        const q = query(
            collection(db, 'tasks'),
            where('userId', '==', user.uid),
            where('completed', '==', false)
        );
        const unsubscribe = onSnapshot(q, (snapshot) => {
            setTasks(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Task)));
        });
        return () => unsubscribe();
    }, [user]);

    const triggerConfetti = () => {
        confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 },
            colors: ['#6366f1', '#10b981', '#f59e0b']
        });
    };

    // Timer Tick
    useEffect(() => {
        if (isActive && timeLeft > 0) {
            timerRef.current = window.setInterval(() => {
                setTimeLeft((prev) => prev - 1);
            }, 1000);
        } else if (timeLeft === 0 && isActive) {
            // Check if still mounted or active to avoid race conditions
            setTimeout(() => setIsActive(false), 0);
            play('success'); // Play sound on finish
            triggerConfetti(); // Celebration!

            if (Notification.permission === 'granted') {
                new Notification(mode === 'focus' ? "Focus Session Complete!" : "Break Over!", {
                    body: mode === 'focus' ? "Time for a break?" : "Ready to focus again?",
                });
            }
        }

        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, [isActive, timeLeft, mode, play]);

    const handleModeChange = (newMode: TimerMode) => {
        setIsActive(false);
        setMode(newMode);
        let newDuration = 25 * 60;

        if (newMode === 'shortBreak') newDuration = 5 * 60;
        else if (newMode === 'longBreak') newDuration = 15 * 60;
        else if (newMode === 'custom') {
            const mins = parseInt(customMinutes) || 25;
            newDuration = mins * 60;
        }

        setDuration(newDuration);
        setTimeLeft(newDuration);
        play('toggle');
    };

    const handleCustomTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value;
        // Only allow numbers
        if (/^\d*$/.test(val)) {
            setCustomMinutes(val);
            if (mode === 'custom') {
                const mins = parseInt(val) || 0;
                const newDuration = Math.min(Math.max(mins, 1), 180) * 60;
                if (mins > 0) {
                    setDuration(newDuration);
                    setTimeLeft(newDuration);
                }
            }
        }
    };

    const toggleTimer = () => {
        setIsActive(!isActive);
        play(isActive ? 'toggle' : 'pop');
        // Auto-enter Zen Mode on start if not already
        if (!isActive && !zenMode && mode === 'focus') {
            // Optional: setZenMode(true); 
            // Let's leave it manual for control, or maybe a user preference later.
        }
    };

    const resetTimer = () => {
        setIsActive(false);
        setTimeLeft(duration);
        play('delete');
    };

    const toggleFullscreen = () => {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen();
            setIsFullscreen(true);
        } else {
            if (document.exitFullscreen) {
                document.exitFullscreen();
                setIsFullscreen(false);
            }
        }
    };

    const handleTaskComplete = async () => {
        if (!selectedTaskId) return;
        try {
            play('success');
            triggerConfetti();
            await updateDoc(doc(db, 'tasks', selectedTaskId), { completed: true });

            // Email Automation
            if (user && selectedTask) {
                import('../utils/emailService').then(({ sendFocusTaskCompletedEmail }) => {
                    sendFocusTaskCompletedEmail(selectedTask, user as any);
                }).catch(err => console.error("Failed to load email service", err));
            }

            setSelectedTaskId(null);
        } catch (error) {
            console.error("Error completing task:", error);
        }
    };

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const progress = duration > 0 ? ((duration - timeLeft) / duration) * 100 : 0;
    const selectedTask = tasks.find(t => t.id === selectedTaskId);

    return (
        <div
            className={`animate-fade-in w-full min-h-[85vh] flex flex-col items-center justify-center p-6 relative overflow-hidden transiton-all duration-700 ${mode === 'focus' ? 'bg-orange-50/50' : mode === 'custom' ? 'bg-violet-50/50' : 'bg-emerald-50/50'}`}
            onClick={() => {
                if (isTaskDropdownOpen) setIsTaskDropdownOpen(false);
                if (isSoundMenuOpen) setIsSoundMenuOpen(false);
            }}
        >

            {/* Background Effects */}
            <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] blur-[100px] rounded-full pointer-events-none -z-10 transition-all duration-1000 ${isActive ? 'scale-125 opacity-40 animate-pulse-slow' : 'scale-100 opacity-20'} ${mode === 'focus' ? 'bg-theme-primary/20' : mode === 'custom' ? 'bg-violet-500/20' : 'bg-emerald-500/20'}`}></div>

            {/* Top Left Controls - Hidden in Zen Mode unless hovered */}
            <div className={`absolute top-6 left-6 z-30 flex items-center gap-3 transition-opacity duration-500 ${zenMode && isActive ? 'opacity-0 hover:opacity-100' : 'opacity-100'}`}>

                {/* Fullscreen Toggle */}
                <button
                    onClick={(e) => { e.stopPropagation(); toggleFullscreen(); }}
                    className="p-3 rounded-full bg-white text-slate-400 hover:text-theme-primary hover:shadow-md transition-all border border-slate-200 shadow-sm"
                    title="Toggle Fullscreen"
                >
                    {isFullscreen ? <MinimizeIcon size={20} /> : <MaximizeIcon size={20} />}
                </button>

                {/* Zen Mode Toggle */}
                <button
                    onClick={(e) => { e.stopPropagation(); setZenMode(!zenMode); }}
                    className={`p-3 rounded-full transition-all border shadow-sm ${zenMode ? 'bg-indigo-50 text-indigo-500 border-indigo-200' : 'bg-white text-slate-400 hover:text-indigo-500 border-slate-200 hover:shadow-md'}`}
                    title="Toggle Zen Mode"
                >
                    {zenMode ? <EyeOffIcon size={20} /> : <EyeIcon size={20} />}
                </button>

                {/* Ambient Sound Menu */}
                <div className="relative">
                    <button
                        onClick={(e) => { e.stopPropagation(); setIsSoundMenuOpen(!isSoundMenuOpen); }}
                        className={`p-3 rounded-full transition-all border shadow-sm ${ambientType !== 'none' ? 'bg-theme-primary/10 text-theme-primary border-theme-primary/20 animate-pulse-slow' : 'bg-white text-slate-400 hover:text-slate-600 border-slate-200 hover:shadow-md'}`}
                        title="Ambient Sounds"
                    >
                        <HeadphonesIcon size={20} />
                    </button>

                    {/* Magic Setup Button */}
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            // Magic Setup Logic
                            setMode('focus');
                            setDuration(45 * 60);
                            setTimeLeft(45 * 60);
                            playAmbient('pink');
                            setAmbientVolume(0.5);
                            setZenMode(true);
                            if (!document.fullscreenElement) {
                                document.documentElement.requestFullscreen().catch(() => { });
                                setIsFullscreen(true);
                            }
                            play('success');
                            alert("✨ Magic Setup Activated!\n\n• Timer set to 45m Deep Work\n• Pink Noise enabled for focus\n• Zen Mode ON\n• Fullscreen ON\n\nGood luck! 🚀");
                        }}
                        className="absolute top-14 right-0 p-3 rounded-full bg-gradient-to-r from-fuchsia-500 to-purple-600 text-white shadow-lg shadow-fuchsia-500/30 hover:scale-110 transition-transform z-50 group"
                        title="Magic Focus Setup"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-wand-2"><path d="m21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2.36 18.64a1.21 1.21 0 0 0 0 1.72l1.28 1.28a1.2 1.2 0 0 0 1.72 0L21.64 5.36a1.2 1.2 0 0 0 0-1.72Z" /><path d="m14 7 3 3" /><path d="M5 6v4" /><path d="M19 14v4" /><path d="M10 2v2" /><path d="M7 8H3" /><path d="M21 16h-4" /><path d="M11 3H9" /></svg>
                    </button>

                    {/* Sound Menu Popover */}
                    {isSoundMenuOpen && (
                        <div
                            className="absolute top-full left-0 mt-3 w-48 bg-white border border-slate-100 rounded-2xl shadow-xl p-2 flex flex-col gap-1 z-50 animate-in fade-in slide-in-from-top-2 duration-200"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="px-3 py-2 flex items-center justify-between">
                                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Soundscape</span>
                                {userRole === 'free' && (
                                    <span className="text-[10px] bg-amber-50 text-amber-500 px-1.5 py-0.5 rounded border border-amber-100 font-bold flex items-center gap-1">
                                        <StarIcon size={8} className="fill-current" /> PRO
                                    </span>
                                )}
                            </div>

                            <button onClick={() => playAmbient('none')} className={`flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-bold transition-all ${ambientType === 'none' ? 'bg-slate-100 text-slate-700' : 'text-slate-400 hover:text-slate-600 hover:bg-slate-50'}`}>
                                <XIcon size={16} /> Silence
                            </button>

                            {/* Pro Sounds Group */}
                            <div className="relative">
                                {userRole === 'free' && (
                                    <div className="absolute inset-0 z-10 bg-white/60 backdrop-blur-[1px] flex items-center justify-center rounded-xl">
                                        <div className="bg-white border border-slate-100 p-2 rounded-full shadow-lg">
                                            <StarIcon size={16} className="text-amber-500 fill-amber-500" />
                                        </div>
                                    </div>
                                )}
                                <div className={userRole === 'free' ? 'opacity-40 pointer-events-none select-none grayscale' : ''}>
                                    <button onClick={() => playAmbient('white')} className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-bold transition-all ${ambientType === 'white' ? 'bg-theme-primary/10 text-theme-primary' : 'text-slate-400 hover:text-slate-600 hover:bg-slate-50'}`}>
                                        <ZapIcon size={16} /> Focus Noise
                                    </button>
                                    <button onClick={() => playAmbient('pink')} className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-bold transition-all ${ambientType === 'pink' ? 'bg-theme-primary/10 text-theme-primary' : 'text-slate-400 hover:text-slate-600 hover:bg-slate-50'}`}>
                                        <CloudRainIcon size={16} /> Soft Rain
                                    </button>
                                    <button onClick={() => playAmbient('brown')} className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-bold transition-all ${ambientType === 'brown' ? 'bg-theme-primary/10 text-theme-primary' : 'text-slate-400 hover:text-slate-600 hover:bg-slate-50'}`}>
                                        <WavesIcon size={16} /> Deep Flow
                                    </button>
                                </div>
                            </div>

                            <div className="h-px bg-slate-100 my-1 mx-2"></div>

                            {/* Simple Volume Slider Logic */}
                            <div className={`px-3 py-2 flex items-center gap-2 ${userRole === 'free' ? 'opacity-40 pointer-events-none' : ''}`}>
                                <span className="text-xs text-slate-400 font-bold">VOL</span>
                                <input
                                    type="range"
                                    min="0" max="1" step="0.1"
                                    value={ambientVolume}
                                    onChange={(e) => setAmbientVolume(parseFloat(e.target.value))}
                                    className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-theme-primary"
                                />
                            </div>
                        </div>
                    )}
                </div>

            </div>

            {/* Mode Switcher - Hidden in Zen Mode */}
            <div className={`relative z-20 flex items-center gap-2 p-1.5 bg-white border border-slate-200 rounded-2xl mb-12 shadow-sm overflow-x-auto max-w-full no-scrollbar transition-all duration-500 ${zenMode ? 'opacity-0 pointer-events-none translate-y-[-20px]' : 'opacity-100 translate-y-0'}`}>
                <button
                    onClick={() => handleModeChange('focus')}
                    className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all whitespace-nowrap ${mode === 'focus' ? 'bg-theme-primary text-white shadow-lg shadow-theme-primary/30' : 'text-slate-400 hover:text-slate-600 hover:bg-slate-50'}`}
                >
                    <ZapIcon size={16} />
                    Focus
                </button>
                <button
                    onClick={() => handleModeChange('shortBreak')}
                    className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all whitespace-nowrap ${mode === 'shortBreak' ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30' : 'text-slate-400 hover:text-slate-600 hover:bg-slate-50'}`}
                >
                    <CoffeeIcon size={16} />
                    5m
                </button>
                <button
                    onClick={() => handleModeChange('longBreak')}
                    className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all whitespace-nowrap ${mode === 'longBreak' ? 'bg-teal-500 text-white shadow-lg shadow-teal-500/30' : 'text-slate-400 hover:text-slate-600 hover:bg-slate-50'}`}
                >
                    <CoffeeIcon size={16} />
                    15m
                </button>
                <button
                    onClick={() => handleModeChange('custom')}
                    className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all whitespace-nowrap ${mode === 'custom' ? 'bg-violet-500 text-white shadow-lg shadow-violet-500/30' : 'text-slate-400 hover:text-slate-600 hover:bg-slate-50'}`}
                >
                    <EditIcon size={16} />
                    Custom
                </button>
            </div>


            {/* Timer Display Container */}
            <div className="relative z-10 flex flex-col items-center bg-white/30 backdrop-blur-md p-10 rounded-[60px] border border-white/40 shadow-xl shadow-theme-primary/5">

                {/* Ring & Time */}
                <div className="relative w-72 h-72 sm:w-80 sm:h-80 flex items-center justify-center mb-10 group cursor-pointer" onClick={mode === 'custom' && !isActive ? undefined : toggleTimer}>
                    {/* Ring implementation same as before */}
                    <div className={`absolute inset-0 rounded-full border-4 border-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 ${isActive ? 'animate-pulse-slow border-theme-primary/20' : ''}`}></div>

                    <svg className="w-full h-full -rotate-90 transform drop-shadow-2xl">
                        <circle cx="50%" cy="50%" r="46%" stroke="currentColor" strokeWidth="8" fill="none" className="text-white/60" />
                        <circle
                            cx="50%" cy="50%" r="46%" stroke="currentColor" strokeWidth="8" fill="none"
                            className={`${mode === 'focus' ? 'text-theme-primary' : mode === 'custom' ? 'text-violet-500' : 'text-emerald-500'} transition-all duration-1000 ease-out`}
                            strokeDasharray={2 * Math.PI * 140}
                            strokeDashoffset={2 * Math.PI * 140 * (1 - progress / 100)}
                            pathLength={100}
                            strokeLinecap="round"
                            style={{
                                strokeDasharray: 100,
                                strokeDashoffset: 100 - progress,
                            }}
                        />
                    </svg>

                    <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
                        {mode === 'custom' && !isActive ? (
                            <div className="flex flex-col items-center animate-in fade-in zoom-in duration-300">
                                <span className="text-sm font-medium text-slate-500 uppercase tracking-wider mb-2">Set Minutes</span>
                                <input
                                    type="text"
                                    value={customMinutes}
                                    onChange={handleCustomTimeChange}
                                    className="text-6xl sm:text-7xl font-black bg-transparent text-slate-800 text-center w-48 focus:outline-none border-b-2 border-slate-400/50 focus:border-violet-500 transition-all placeholder-slate-400"
                                    placeholder="25"
                                    autoFocus
                                />
                            </div>
                        ) : (
                            <span className="text-7xl sm:text-8xl font-black tabular-nums tracking-tighter text-slate-800 drop-shadow-sm select-none">
                                {formatTime(timeLeft)}
                            </span>
                        )}

                        <span className={`mt-2 text-sm font-bold uppercase tracking-[0.2em] animate-pulse-slow ${isActive ? 'text-slate-600' : 'text-slate-500'}`}>
                            {isActive ? (mode === 'focus' ? 'Flowing' : mode === 'custom' ? 'Custom Focus' : 'Recharging') : mode === 'custom' ? '' : 'Paused'}
                        </span>
                    </div>
                </div>
            </div>

            {/* Main Controls - Partially hidden in Zen Mode */}
            <div className={`flex items-center gap-6 mb-12 transition-all duration-500 ${zenMode ? 'opacity-20 hover:opacity-100' : 'opacity-100'}`}>
                <button
                    onClick={resetTimer}
                    className="p-4 rounded-full bg-white text-slate-400 hover:text-orange-500 hover:shadow-lg transition-all border border-slate-100 shadow-sm hover:scale-105 active:scale-95"
                >
                    <XIcon size={24} />
                </button>

                <button
                    onClick={toggleTimer}
                    className={`w-20 h-20 rounded-full flex items-center justify-center transition-all bg-gradient-to-br shadow-2xl hover:scale-105 active:scale-95 border-4 border-white
                        ${mode !== 'focus' && mode !== 'custom'
                            ? (isActive ? 'from-emerald-500 to-teal-600 shadow-emerald-500/40' : 'from-emerald-400 to-teal-500 shadow-emerald-500/40')
                            : (isActive ? 'from-theme-primary to-theme-secondary shadow-theme-primary/40' : 'from-theme-primary to-theme-secondary shadow-theme-primary/40')
                        }`}
                >
                    {isActive ? <PauseIcon size={32} className="text-white fill-current" /> : <PlayIcon size={32} className="text-white fill-current translate-x-1" />}
                </button>

                <button
                    onClick={handleTaskComplete}
                    disabled={!selectedTaskId}
                    className="p-4 rounded-full bg-white text-slate-400 hover:text-theme-primary hover:border-theme-primary/50 transition-all border border-slate-100 shadow-sm hover:scale-105 active:scale-95 disabled:opacity-30 disabled:hover:scale-100"
                >
                    <CheckIcon size={24} />
                </button>
            </div>

            {/* Custom Task Dropdown - Hidden in Zen Mode if active */}
            <div className={`relative z-10 w-full max-w-md transition-all duration-500 ${zenMode ? 'opacity-0 pointer-events-none translate-y-[20px]' : isActive ? 'opacity-40 blur-[1px] hover:opacity-100 hover:blur-0' : 'opacity-100'}`}>

                {selectedTaskId && selectedTask ? (
                    <div className="text-center group cursor-pointer" onClick={() => setSelectedTaskId(null)}>
                        <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mb-2 group-hover:text-theme-primary transition-colors">Currently Focusing On</p>
                        <h3 className="text-2xl font-bold text-slate-700 leading-tight mb-2 group-hover:underline decoration-theme-primary/50 decoration-2 underline-offset-4">{selectedTask.text}</h3>
                        <div className="flex items-center justify-center gap-2">
                            <span className={`w-1.5 h-1.5 rounded-full ${selectedTask.priority === 'high' ? 'bg-orange-500' : selectedTask.priority === 'medium' ? 'bg-amber-500' : 'bg-blue-500'}`}></span>
                            <span className="text-slate-500 text-xs font-bold bg-white px-2 py-0.5 rounded-md border border-slate-200 shadow-sm">{selectedTask.categoryId}</span>
                        </div>
                    </div>
                ) : (
                    <div className="relative">
                        <button
                            onClick={(e) => { e.stopPropagation(); setIsTaskDropdownOpen(!isTaskDropdownOpen); }}
                            className="w-full flex items-center justify-between bg-white border border-slate-200 rounded-2xl py-3.5 pl-4 pr-4 text-sm font-bold text-slate-600 hover:border-slate-300 hover:shadow-md transition-all group"
                            disabled={isActive}
                        >
                            <span className="flex items-center gap-3">
                                <TargetIcon size={18} className="text-slate-400 group-hover:text-theme-primary transition-colors" />
                                <span className="text-slate-400 group-hover:text-slate-600">Select a task to focus on...</span>
                            </span>
                            <ChevronDownIcon size={16} className={`text-slate-400 transition-transform duration-300 ${isTaskDropdownOpen ? 'rotate-180' : ''}`} />
                        </button>

                        {/* Dropdown Menu */}
                        {isTaskDropdownOpen && (
                            <div className="absolute top-full left-0 right-0 mt-2 max-h-60 overflow-y-auto bg-white border border-slate-100 rounded-2xl shadow-xl z-50 animate-in fade-in zoom-in-95 duration-200 custom-scrollbar">
                                {tasks.length === 0 ? (
                                    <div className="p-4 text-center text-slate-400 text-sm">No incomplete tasks found.</div>
                                ) : (
                                    tasks.map(task => (
                                        <div
                                            key={task.id}
                                            onClick={() => { setSelectedTaskId(task.id!); setIsTaskDropdownOpen(false); }}
                                            className="p-3 border-b border-slate-100 last:border-0 hover:bg-slate-50 cursor-pointer transition-colors flex items-center justify-between group"
                                        >
                                            <div className="flex items-center gap-3">
                                                <span className={`w-2 h-2 rounded-full ${task.priority === 'high' ? 'bg-orange-500' : task.priority === 'medium' ? 'bg-amber-500' : 'bg-blue-500'}`}></span>
                                                <span className="text-slate-600 group-hover:text-theme-primary transition-colors font-medium">{task.text}</span>
                                            </div>
                                            <span className="text-xs text-slate-400 bg-slate-50 px-2 py-0.5 rounded border border-slate-100">{task.categoryId}</span>
                                        </div>
                                    ))
                                )}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default FocusMode;
