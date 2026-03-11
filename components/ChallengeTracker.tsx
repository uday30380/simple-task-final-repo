import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { QuoteIcon, CheckIcon, StarIcon, TrophyIcon, ActivityIcon, LockIcon, ChevronLeftIcon } from './Icons';
import { useAuth } from '../context/AuthContext';
import { doc, onSnapshot, updateDoc } from 'firebase/firestore';
import { db } from '../utils/firebase';
import { logUserActivity } from '../utils/activityLogger';
import CertificatePage from './CertificatePage';
import { useGamification } from '../hooks/useGamification';
import { useToast } from '../context/ToastContext';

interface DayStatus {
    day: number;
    completed: boolean;
}

interface ChallengeData {
    challengeName: string;
    days: DayStatus[];
    startDate: string;
    completed: boolean;
}

interface ChallengeTrackerProps {
    challengeId: string;
    onBack: () => void;
}


const QUOTES = [
    { text: "Success is the sum of small efforts, repeated day in and day out.", author: "Robert Collier" },
    { text: "We are what we repeatedly do. Excellence, then, is not an act, but a habit.", author: "Aristotle" },
    { text: "The secret of your future is hidden in your daily routine.", author: "Mike Murdock" },
    { text: "Consistency is what transforms average into excellence.", author: "Unknown" },
    { text: "Don't watch the clock; do what it does. Keep going.", author: "Sam Levenson" },
    { text: "Discipline is choosing between what you want now and what you want most.", author: "Abraham Lincoln" },
    { text: "Your future is created by what you do today, not tomorrow.", author: "Robert Kiyosaki" },
    { text: "It's not about being the best. It's about being better than you were yesterday.", author: "Unknown" },
    { text: "Motivation is what gets you started. Habit is what keeps you going.", author: "Jim Ryun" },
    { text: "Small daily improvements over time lead to stunning results.", author: "Robin Sharma" }
];

// Simple Sound Synth
const playSuccessSound = (type: 'check' | 'milestone' | 'complete') => {
    try {
        const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
        if (!AudioContext) return;

        const ctx = new AudioContext();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.connect(gain);
        gain.connect(ctx.destination);

        const now = ctx.currentTime;

        if (type === 'check') {
            // Pleasant "Ding"
            osc.type = 'sine';
            osc.frequency.setValueAtTime(523.25, now); // C5
            osc.frequency.exponentialRampToValueAtTime(1046.5, now + 0.1); // C6
            gain.gain.setValueAtTime(0.1, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
            osc.start(now);
            osc.stop(now + 0.3);
        } else if (type === 'milestone') {
            // Major Triad Arpeggio
            ['triangle', 'sine'].forEach((wave: any) => {
                const o = ctx.createOscillator();
                const g = ctx.createGain();
                o.type = wave;
                o.connect(g);
                g.connect(ctx.destination);

                // C E G C
                [523.25, 659.25, 783.99, 1046.50].forEach((freq, idx) => {
                    o.frequency.setValueAtTime(freq, now + idx * 0.1);
                });

                g.gain.setValueAtTime(0.1, now);
                g.gain.linearRampToValueAtTime(0, now + 0.6);

                o.start(now);
                o.stop(now + 0.6);
            });
        }
    } catch (e) {
        console.error("Audio play error", e);
    }
};

const triggerConfetti = () => {
    const duration = 3 * 1000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };
    const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min;

    const interval: any = setInterval(function () {
        const timeLeft = animationEnd - Date.now();
        if (timeLeft <= 0) {
            return clearInterval(interval);
        }
        const particleCount = 50 * (timeLeft / duration);
        confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } });
        confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } });
    }, 250);
};

const ChallengeTracker: React.FC<ChallengeTrackerProps> = ({ challengeId, onBack }) => {
    const { user } = useAuth();
    const { addXP } = useGamification();
    const { showToast } = useToast();
    const [days, setDays] = useState<DayStatus[]>([]);
    const [challengeName, setChallengeName] = useState<string>('');
    const [loading, setLoading] = useState(true);
    const [showCertificate, setShowCertificate] = useState(false);
    // Initialize quote function to avoid useEffect setState
    const [quote] = useState(() => QUOTES[Math.floor(Math.random() * QUOTES.length)]); // Initialize Data from Firebase
    useEffect(() => {
        if (!user || !challengeId) return;

        const challengeRef = doc(db, `users/${user.uid}/challenges/${challengeId}`);

        const unsubscribe = onSnapshot(challengeRef, (docSnap) => {
            if (docSnap.exists()) {
                const data = docSnap.data() as ChallengeData;
                setDays(data.days);
                setChallengeName(data.challengeName);
                setLoading(false);
            } else {
                setLoading(false);
                showToast("Challenge not found.", 'error');
            }
        });

        return () => unsubscribe();
    }, [user, challengeId, showToast]);



    // Calculate Streak directly
    const streak = days.filter(d => d.completed).length;

    const toggleDay = async (dayIndex: number) => {
        if (!user) return;

        const newDays = [...days];

        // Prevent unmarking a completed day
        if (newDays[dayIndex].completed) {
            showToast("You cannot unmark a completed day!", 'error');
            return;
        }


        // RULE 1: Sequential Progress (Exception: Day 1 is always open if no progress)
        if (dayIndex > 0 && !newDays[dayIndex - 1].completed) {
            showToast("Please complete previous days first!", 'error');
            return;
        }



        // Mark as completed
        const updates: Partial<ChallengeData> = {
            days: newDays.map((d, i) => i === dayIndex ? { ...d, completed: true } : d)
        };

        // Check for Challenge Completion
        if (completedCount === 21) {
            updates.completed = true;
            triggerConfetti();
            playSuccessSound('milestone');
            showToast("🎉 CHALLENGE COMPLETED!", 'success', "You are amazing!");
            addXP(50, "Challenge Completed");
            await logUserActivity(user.uid, 'CHALLENGE_PROGRESS', `Completed 21-Day Challenge: "${challengeName}"`);
        } else if ([7, 14].includes(completedCount)) {
            triggerConfetti();
            playSuccessSound('milestone');
            showToast(`🎉 ${completedCount} Days Streak!`, 'success');
            addXP(20, "Milestone Reached");
            await logUserActivity(user.uid, 'CHALLENGE_PROGRESS', `Reached ${completedCount}-Day Streak in "${challengeName}"`);
        } else {
            playSuccessSound('check');
            showToast("✨ Day Completed!", 'success');
            addXP(5, "Daily Challenge");
            await logUserActivity(user.uid, 'CHALLENGE_PROGRESS', `Completed Day ${dayIndex + 1} of "${challengeName}"`);
        }

        try {
            await updateDoc(doc(db, `users/${user.uid}/challenges/${challengeId}`), updates);
        } catch (error) {
            console.error("Error updating day:", error);
            showToast("Failed to save progress", 'error');
        }
    };



    const completedCount = days.filter(d => d.completed).length;
    const progressPercentage = Math.round((completedCount / 21) * 100);

    const nextDayIndex = days.findIndex(d => !d.completed);
    const activeDayIndex = nextDayIndex === -1 ? 20 : nextDayIndex;

    if (showCertificate) {
        return (
            <CertificatePage
                type="gold"
                level={streak} // Or just show max
                customTitle={`21 Days of ${challengeName}`}
                onBack={() => setShowCertificate(false)}
            />
        );
    }

    if (loading) {
        return <div className="flex justify-center items-center h-96"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div></div>;
    }

    // MAIN TRACKER VIEW
    return (
        <div className="p-4 md:p-10 max-w-7xl mx-auto space-y-10 animate-fade-in pb-24 relative">

            {/* Back Button */}
            <button
                onClick={onBack}
                className="absolute top-4 left-4 md:left-10 z-20 flex items-center gap-2 text-slate-500 hover:text-indigo-600 transition-colors bg-white/50 backdrop-blur-sm px-4 py-2 rounded-xl"
            >
                <ChevronLeftIcon size={20} />
                <span className="font-bold text-sm">Dashboard</span>
            </button>



            {/* Page Header */}
            <header className="space-y-6 pt-12 md:pt-0">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="flex items-center gap-4">
                        <div className="relative p-4 bg-gradient-to-br from-indigo-500 via-purple-500 to-purple-600 rounded-3xl shadow-2xl shadow-indigo-500/30 group hover:scale-105 transition-transform duration-300">
                            <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent rounded-3xl group-hover:from-white/30 transition-all"></div>
                            <TrophyIcon className="text-white relative z-10" size={36} />
                        </div>
                        <div>
                            <h1 className="text-4xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-slate-800 to-slate-600 tracking-tight">
                                {challengeName}
                            </h1>
                            <p className="text-slate-500 font-semibold mt-1">21 Days Challenge</p>
                        </div>
                    </div>

                    {completedCount === 21 && (
                        <button
                            onClick={() => setShowCertificate(true)}
                            className="px-8 py-4 bg-gradient-to-r from-yellow-400 to-orange-500 text-white rounded-2xl font-black shadow-xl shadow-orange-500/30 hover:scale-105 transition-all flex items-center gap-3 animate-pulse"
                        >
                            <StarIcon className="fill-white" size={24} />
                            Claim Certificate
                        </button>
                    )}
                </div>

                <div className="relative group">
                    <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/10 to-purple-500/10 rounded-[2rem] blur-3xl group-hover:blur-3xl transition-all opacity-100"></div>
                    <div className="relative p-8 bg-white/60 backdrop-blur-2xl rounded-[2rem] border border-white/60 shadow-2xl shadow-indigo-100/40 overflow-hidden ring-1 ring-white/50">
                        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-indigo-100/40 to-purple-100/40 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>
                        <div className="relative z-10 max-w-3xl">
                            <div className="flex items-center gap-2 text-indigo-600 mb-3 font-black uppercase tracking-widest text-xs">
                                <div className="p-1.5 bg-indigo-100 rounded-lg">
                                    <ActivityIcon size={16} />
                                </div>
                                <span>Consistency is Key</span>
                            </div>
                            <p className="text-slate-700 leading-relaxed text-lg font-medium">
                                Psychology says it takes <strong className="text-slate-900 font-black">21 days</strong> to form a new habit.
                                <span className="block mt-3 px-4 py-2.5 bg-gradient-to-r from-indigo-50 to-purple-50 border-l-4 border-indigo-500 rounded-r-xl font-semibold text-indigo-700">
                                    📅 Rule: Consistency needs time!
                                </span>
                            </p>
                        </div>
                    </div>
                </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* Main Tracker Grid */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="relative group">
                        <div className="absolute inset-0 bg-gradient-to-br from-slate-200/50 to-slate-100/50 rounded-[2.5rem] blur-xl group-hover:blur-2xl transition-all"></div>
                        <div className="relative bg-white/90 backdrop-blur-sm rounded-[2.5rem] p-8 shadow-2xl shadow-slate-200/60 border-2 border-white">
                            <div className="mb-8 flex justify-between items-center">
                                <h3 className="text-2xl font-black text-slate-800 tracking-tight">Your Journey</h3>
                                <div className="px-5 py-2 bg-gradient-to-r from-emerald-50 to-green-50 text-green-700 rounded-2xl text-sm font-black border-2 border-green-100 shadow-lg shadow-green-100/50">
                                    {21 - completedCount} days left
                                </div>
                            </div>

                            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-7 gap-4">
                                {days.map((day, index) => {
                                    const isCompleted = day.completed;
                                    const isLocked = index > activeDayIndex;

                                    return (
                                        <div
                                            key={day.day}
                                            onClick={() => toggleDay(index)}
                                            className={`
                                      aspect-square rounded-[1.75rem] flex flex-col items-center justify-center transition-all duration-500 relative group/day overflow-hidden
                                      ${isCompleted
                                                    ? 'bg-gradient-to-br from-violet-600 via-indigo-600 to-purple-600 text-white shadow-xl shadow-indigo-500/30 scale-100 cursor-default ring-1 ring-white/20'
                                                    : isLocked
                                                        ? 'bg-slate-50/50 text-slate-300 cursor-not-allowed border-2 border-slate-100/50'
                                                        : 'bg-white/40 backdrop-blur-md border-[3px] border-indigo-100 text-indigo-600 hover:border-indigo-300 hover:bg-white/60 hover:scale-110 hover:shadow-xl hover:shadow-indigo-200/40 cursor-pointer'
                                                }
                                  `}
                                        >
                                            {isCompleted && (
                                                <>
                                                    <div className="absolute inset-0 bg-gradient-to-br from-white/30 to-transparent animate-pulse rounded-3xl"></div>
                                                    <div className="absolute inset-0 bg-white/10 rounded-3xl opacity-0 group-hover/day:opacity-100 transition-opacity"></div>
                                                </>
                                            )}

                                            {!isCompleted && !isLocked && (
                                                <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/0 to-purple-500/0 group-hover/day:from-indigo-500/10 group-hover/day:to-purple-500/10 rounded-3xl transition-all duration-300"></div>
                                            )}

                                            <span className={`text-[10px] font-black uppercase tracking-widest mb-0.5 relative z-10 ${isCompleted ? 'text-indigo-200' : isLocked ? 'text-slate-300' : 'text-indigo-400'
                                                }`}>Day</span>
                                            <span className="text-3xl font-black relative z-10">{day.day}</span>

                                            <div className="absolute top-2.5 right-2.5">
                                                {isCompleted ? (
                                                    <div className="p-1 bg-white/20 rounded-full backdrop-blur-sm">
                                                        <CheckIcon size={16} className="text-white" />
                                                    </div>
                                                ) : isLocked ? (
                                                    <div className="p-1 bg-slate-100 rounded-full">
                                                        <LockIcon size={14} className="text-slate-400" />
                                                    </div>
                                                ) : null}
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        </div>
                    </div>

                    {/* Motivation Quote */}
                    <div className="relative group">
                        <div className="absolute inset-0 bg-gradient-to-r from-orange-500/30 to-pink-500/30 rounded-[2.5rem] blur-2xl group-hover:blur-3xl transition-all"></div>
                        <div className="relative bg-gradient-to-r from-orange-400 via-orange-500 to-pink-500 rounded-[2.5rem] p-8 text-white shadow-2xl shadow-orange-500/30 overflow-hidden">
                            <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 group-hover:bg-white/20 transition-colors"></div>
                            <div className="absolute bottom-0 left-0 w-64 h-64 bg-black/5 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2"></div>
                            <div className="relative z-10 flex gap-5">
                                <div className="p-4 bg-white/25 backdrop-blur-md rounded-2xl h-fit shadow-lg">
                                    <QuoteIcon className="text-white fill-current" size={28} />
                                </div>
                                <div>
                                    <h4 className="font-black text-xl mb-3 opacity-95 tracking-tight">Daily Wisdom</h4>
                                    <p className="font-semibold text-lg leading-relaxed opacity-95">"{quote.text}"</p>
                                    <p className="mt-3 text-sm opacity-75 font-medium">— {quote.author}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Sidebar */}
                <div className="space-y-6">

                    {/* Progress Card */}
                    <div className="relative group">
                        <div className="absolute inset-0 bg-gradient-to-br from-indigo-200/40 to-purple-200/40 rounded-[2.5rem] blur-2xl group-hover:blur-3xl transition-all"></div>
                        <div className="relative bg-white/90 backdrop-blur-sm rounded-[2.5rem] p-8 shadow-2xl shadow-slate-200/60 border-2 border-white flex flex-col items-center text-center overflow-hidden">
                            <h3 className="text-xl font-black text-slate-800 mb-8 w-full text-left tracking-tight">Progress</h3>

                            {/* Circular Progress */}
                            <div className="relative w-52 h-52 mb-8">
                                <div className="absolute inset-0 bg-gradient-to-br from-indigo-100/50 to-purple-100/50 rounded-full blur-2xl"></div>
                                <svg className="w-full h-full transform -rotate-90 relative z-10">
                                    <circle
                                        cx="104"
                                        cy="104"
                                        r="96"
                                        stroke="currentColor"
                                        strokeWidth="14"
                                        fill="transparent"
                                        className="text-slate-100"
                                    />
                                    <circle
                                        cx="104"
                                        cy="104"
                                        r="96"
                                        stroke="url(#gradient)"
                                        strokeWidth="14"
                                        fill="transparent"
                                        strokeDasharray={2 * Math.PI * 96}
                                        strokeDashoffset={2 * Math.PI * 96 * (1 - progressPercentage / 100)}
                                        className="transition-all duration-1000 ease-out drop-shadow-lg"
                                        strokeLinecap="round"
                                    />
                                    <defs>
                                        <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                                            <stop offset="0%" stopColor="#6366f1" />
                                            <stop offset="50%" stopColor="#8b5cf6" />
                                            <stop offset="100%" stopColor="#a855f7" />
                                        </linearGradient>
                                    </defs>
                                </svg>
                                <div className="absolute inset-0 flex flex-col items-center justify-center">
                                    <span className="text-5xl font-black bg-gradient-to-br from-indigo-600 to-purple-600 bg-clip-text text-transparent">{progressPercentage}%</span>
                                    <span className="text-slate-500 text-xs font-black uppercase tracking-widest mt-1">Completed</span>
                                </div>
                            </div>

                            <div className="w-full grid grid-cols-2 gap-4">
                                <div className="p-5 bg-gradient-to-br from-indigo-50 to-indigo-100/50 rounded-2xl border-2 border-indigo-100 shadow-lg shadow-indigo-100/50 hover:scale-105 transition-transform duration-300">
                                    <div className="text-3xl font-black bg-gradient-to-br from-indigo-600 to-indigo-500 bg-clip-text text-transparent">{completedCount}</div>
                                    <div className="text-[10px] font-black text-indigo-500 uppercase tracking-wider mt-1">Days Done</div>
                                </div>
                                <div className="p-5 bg-gradient-to-br from-orange-50 to-orange-100/50 rounded-2xl border-2 border-orange-100 shadow-lg shadow-orange-100/50 hover:scale-105 transition-transform duration-300">
                                    <div className="text-3xl font-black bg-gradient-to-br from-orange-600 to-orange-500 bg-clip-text text-transparent">{21 - completedCount}</div>
                                    <div className="text-[10px] font-black text-orange-500 uppercase tracking-wider mt-1">Remaining</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Streak Card */}
                    <div className="relative group">
                        <div className="absolute inset-0 bg-gradient-to-br from-yellow-200/40 to-amber-200/40 rounded-[2.5rem] blur-2xl group-hover:blur-3xl transition-all"></div>
                        <div className="relative bg-white/90 backdrop-blur-sm rounded-[2.5rem] p-8 shadow-2xl shadow-slate-200/60 border-2 border-white">
                            <div className="flex items-center gap-4 mb-6">
                                <div className="relative p-4 bg-gradient-to-br from-yellow-100 to-amber-100 rounded-2xl text-yellow-600 shadow-lg shadow-yellow-100/50 group-hover:scale-110 transition-transform duration-300">
                                    <div className="absolute inset-0 bg-gradient-to-br from-yellow-200/50 to-transparent rounded-2xl"></div>
                                    <StarIcon size={28} className="fill-current relative z-10" />
                                </div>
                                <div>
                                    <h4 className="font-black text-slate-900 text-xl tracking-tight">Current Streak</h4>
                                    <p className="text-slate-600 text-sm font-bold mt-0.5">
                                        <span className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-600 to-amber-600">{streak}</span>
                                        <span className="ml-1">Day{streak !== 1 ? 's' : ''}</span>
                                    </p>
                                </div>
                            </div>
                            <div className="px-5 py-3.5 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-2xl text-sm font-black text-white text-center shadow-lg shadow-indigo-200/50 animate-pulse">
                                🚀 Ready for today's challenge?
                            </div>
                        </div>
                    </div>

                </div>

            </div>

        </div>
    );
};

export default ChallengeTracker;
