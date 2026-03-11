import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { collection, query, onSnapshot, addDoc, deleteDoc, doc } from 'firebase/firestore';
import { db } from '../utils/firebase';
import { PlusCircle, TrophyIcon, TrashIcon, ArrowRightIcon, ShieldIcon } from './Icons';
import confetti from 'canvas-confetti';
import Logo from './Logo';

interface Challenge {
    id: string;
    challengeName: string;
    startDate: string;
    completed: boolean;
    days: { completed: boolean }[];
}

interface ChallengeDashboardProps {
    onSelectChallenge: (id: string) => void;
}

const ChallengeDashboard: React.FC<ChallengeDashboardProps> = ({ onSelectChallenge }) => {
    const { user } = useAuth();
    const [challenges, setChallenges] = useState<Challenge[]>([]);
    const [loading, setLoading] = useState(true);
    const [newChallengeName, setNewChallengeName] = useState('');
    const [isCreating, setIsCreating] = useState(false);

    // Rules Modal State
    const [showRules, setShowRules] = useState(false);
    const [pendingName, setPendingName] = useState('');

    useEffect(() => {
        if (!user) return;

        const q = query(collection(db, `users/${user.uid}/challenges`));
        const unsubscribe = onSnapshot(q, (snapshot) => {
            const challengesData = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            })) as unknown as Challenge[];
            setChallenges(challengesData);
            setLoading(false);
        });

        return () => unsubscribe();
    }, [user]);

    const handleInitiateChallenge = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newChallengeName.trim()) return;
        setPendingName(newChallengeName);
        setShowRules(true);
    };

    const confirmCreateChallenge = async () => {
        if (!pendingName.trim() || !user) return;

        setIsCreating(true);
        const initialDays = Array.from({ length: 21 }, (_, i) => ({
            day: i + 1,
            completed: false,
        }));

        const newChallenge = {
            challengeName: pendingName.trim(),
            days: initialDays,
            startDate: new Date().toISOString(),
            completed: false
        };

        try {
            await addDoc(collection(db, `users/${user.uid}/challenges`), newChallenge);
            setNewChallengeName('');
            setPendingName('');
            setShowRules(false);
            confetti({
                particleCount: 150,
                spread: 70,
                origin: { y: 0.6 }
            });
        } catch (error) {
            console.error("Error creating challenge:", error);
            alert("Failed to create challenge. Please try again.");
        } finally {
            setIsCreating(false);
        }
    };

    const handleDeleteChallenge = async (id: string) => {
        if (!user || !window.confirm("Are you sure you want to delete this challenge? This cannot be undone.")) return;

        try {
            await deleteDoc(doc(db, `users/${user.uid}/challenges/${id}`));
        } catch (error) {
            console.error("Error deleting challenge:", error);
            alert("Failed to delete challenge.");
        }
    };

    if (loading) {
        return <div className="flex justify-center items-center h-96"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div></div>;
    }

    return (
        <div className="p-4 md:p-10 max-w-7xl mx-auto space-y-10 animate-fade-in pb-24 relative">

            {/* Rules "Page" Overlay */}
            {showRules && (
                <div className="fixed inset-0 z-[100] bg-slate-50 overflow-y-auto animate-[slideUp_0.6s_cubic-bezier(0.16,1,0.3,1)_forwards]">
                    <style>{`
                        @keyframes slideUp {
                            from { transform: translateY(100%); opacity: 0; }
                            to { transform: translateY(0); opacity: 1; }
                        }
                        @keyframes fadeInDelay {
                            from { opacity: 0; transform: translateY(20px); }
                            to { opacity: 1; transform: translateY(0); }
                        }
                    `}</style>

                    <div className="min-h-screen flex flex-col items-center justify-center p-6 md:p-12 relative">
                        {/* Background Elements */}
                        <div className="absolute top-0 inset-x-0 h-64 bg-gradient-to-b from-indigo-50 to-transparent pointer-events-none" />

                        <div className="max-w-3xl w-full relative z-10">
                            {/* Header */}
                            <div className="text-center mb-12 space-y-4 animate-[fadeInDelay_0.8s_ease-out_0.2s_both]">
                                <div className="inline-flex p-5 bg-white rounded-full shadow-xl shadow-indigo-100 mb-2">
                                    <ShieldIcon size={48} className="text-indigo-600" />
                                </div>
                                <h2 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight">The Commitment</h2>
                                <p className="text-xl text-slate-500 font-medium max-w-lg mx-auto">
                                    You are about to start the <span className="text-indigo-600 font-bold">21-Day Protocol</span>.
                                    Integrity is your currency.
                                </p>
                            </div>

                            {/* Rules Grid */}
                            <div className="grid gap-4 md:gap-6 mb-12">
                                {[
                                    { title: "Unwavering Consistency", desc: "Check in every single day. No excuses." },
                                    { title: "No Turning Back", desc: "Completed days cannot be undone. History is written." },
                                    { title: "Sequential Progress", desc: "One step at a time. The path is forward." },
                                    { title: "21 Days to Glory", desc: "True habit formation requires endurance." },
                                    { title: "Earn Your Victory", desc: "Certificates are proof of your resilience." }
                                ].map((rule, idx) => (
                                    <div
                                        key={idx}
                                        className="flex items-center gap-6 p-6 bg-white rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-all group"
                                        style={{ animation: `fadeInDelay 0.5s ease-out ${0.4 + (idx * 0.1)}s both` }}
                                    >
                                        <div className="w-12 h-12 flex items-center justify-center bg-indigo-50 text-indigo-600 rounded-2xl group-hover:bg-indigo-600 group-hover:text-white transition-colors duration-500 font-black text-lg">
                                            {idx + 1}
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-black text-slate-800 mb-1">{rule.title}</h3>
                                            <p className="text-slate-500 font-medium leading-relaxed">{rule.desc}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Actions */}
                            <div className="flex flex-col md:flex-row gap-4 justify-center items-center animate-[fadeInDelay_0.5s_ease-out_1.0s_both] pb-12">
                                <button
                                    onClick={() => setShowRules(false)}
                                    className="px-8 py-4 text-slate-400 font-bold hover:text-slate-600 hover:bg-white rounded-2xl transition-all"
                                >
                                    I'm not ready yet
                                </button>
                                <button
                                    onClick={confirmCreateChallenge}
                                    disabled={isCreating}
                                    className="px-12 py-5 bg-slate-900 text-white rounded-2xl font-black text-lg shadow-2xl hover:scale-105 active:scale-95 transition-all flex items-center gap-3 group"
                                >
                                    {isCreating ? 'Initializing...' : 'I Accept the Challenge'}
                                    <ArrowRightIcon className="group-hover:translate-x-1 transition-transform" />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <header className="space-y-4">
                <div className="flex flex-col md:flex-row md:items-center gap-6">
                    {/* Animated Logo Replacement */}
                    <div className="scale-75 origin-left md:scale-90">
                        <Logo size="medium" animated={true} showText={false} />
                    </div>

                    <div>
                        <h1 className="text-3xl md:text-4xl font-black text-slate-800 tracking-tight">Challenge Dashboard</h1>
                        <p className="text-slate-500 font-medium">Manage your active 21-day habits</p>
                    </div>
                </div>
            </header>

            {/* Create New Challenge with a Modern Material UI-ish floating input look */}
            <div className="bg-white/60 backdrop-blur-xl border border-white/60 rounded-[2rem] p-8 shadow-xl shadow-indigo-100/20">
                <h3 className="text-xl font-bold text-slate-800 mb-4">Start a New Challenge</h3>
                <form onSubmit={handleInitiateChallenge} className="flex flex-col sm:flex-row gap-4">
                    <input
                        type="text"
                        value={newChallengeName}
                        onChange={(e) => setNewChallengeName(e.target.value)}
                        placeholder="e.g. Read 30 mins, No Sugar, Meditation..."
                        className="flex-1 px-6 py-4 rounded-2xl bg-white border-2 border-slate-100 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 outline-none transition-all font-bold text-slate-700 placeholder:font-medium placeholder:text-slate-400"
                    />
                    <button
                        type="submit"
                        disabled={!newChallengeName.trim() || isCreating}
                        className="px-8 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-2xl font-bold hover:shadow-lg hover:shadow-indigo-500/30 hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 whitespace-nowrap"
                    >
                        <PlusCircle size={20} />
                        {isCreating ? 'Creating...' : 'Start Challenge'}
                    </button>
                </form>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {challenges.map((challenge, index) => {
                    const completedCount = challenge.days ? challenge.days.filter(d => d.completed).length : 0;
                    const progress = Math.round((completedCount / 21) * 100);
                    const challengeNumber = String(index + 1).padStart(2, '0');

                    return (
                        <div
                            key={challenge.id}
                            onClick={() => onSelectChallenge(challenge.id)}
                            className="group relative bg-white rounded-[2.5rem] p-8 shadow-sm hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 cursor-pointer border border-slate-100/60 overflow-hidden"
                        >
                            {/* Decorative Background Numbers */}
                            <div className="absolute -right-4 -top-4 text-[8rem] font-black text-slate-50 opacity-50 group-hover:text-indigo-50/80 transition-colors select-none z-0">
                                {challengeNumber}
                            </div>

                            {/* Hover Gradient */}
                            <div className="absolute inset-0 bg-gradient-to-br from-indigo-50/0 via-purple-50/0 to-pink-50/0 group-hover:from-indigo-50/80 group-hover:via-purple-50/30 group-hover:to-pink-50/30 transition-all duration-500 opacity-0 group-hover:opacity-100 z-0"></div>

                            <div className="relative z-10 flex flex-col h-full">
                                <div className="flex justify-between items-start mb-8">
                                    <div className="flex flex-col">
                                        <span className="text-xs font-black text-indigo-500 uppercase tracking-widest mb-1">Challenge {challengeNumber}</span>
                                        <h3 className="text-2xl font-black text-slate-800 leading-tight group-hover:text-indigo-600 transition-colors duration-300 line-clamp-2">
                                            {challenge.challengeName}
                                        </h3>
                                    </div>

                                    <button
                                        onClick={(e) => { e.stopPropagation(); handleDeleteChallenge(challenge.id); }}
                                        className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all duration-300 opacity-0 group-hover:opacity-100"
                                        title="Delete Challenge"
                                    >
                                        <TrashIcon size={18} />
                                    </button>
                                </div>

                                <div className="flex-1">
                                    <div className="flex items-end justify-between mb-4">
                                        <div className="flex flex-col">
                                            <span className="text-4xl font-black text-slate-800 tracking-tight group-hover:text-indigo-600 transition-colors">{completedCount}</span>
                                            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Days Complete</span>
                                        </div>
                                        <div className="w-12 h-12 rounded-2xl flex items-center justify-center bg-white border-2 border-slate-100 shadow-sm group-hover:border-indigo-100 group-hover:scale-110 transition-all">
                                            <div style={{
                                                background: `conic-gradient(from 0deg, #6366f1 ${progress}%, #f1f5f9 ${progress}% 100%)`
                                            }} className="w-8 h-8 rounded-full flex items-center justify-center transition-all duration-1000">
                                                <div className="w-5 h-5 bg-white rounded-full"></div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Progress Bar */}
                                    <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-full transition-all duration-1000 ease-out relative group-hover:shadow-[0_0_15px_rgba(99,102,241,0.5)]"
                                            style={{ width: `${progress}%` }}
                                        ></div>
                                    </div>
                                </div>

                                <div className="mt-6 flex items-center justify-between pt-4 border-t border-slate-50/50">
                                    <span className="text-xs font-bold text-slate-400 group-hover:text-indigo-500 transition-colors">
                                        {completedCount === 21 ? 'Completed' : `${21 - completedCount} Days Left`}
                                    </span>
                                    <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center group-hover:bg-indigo-600 group-hover:text-white transition-all duration-300 shadow-sm group-hover:shadow-indigo-500/30">
                                        <ArrowRightIcon size={14} className="group-hover:translate-x-0.5 transition-transform" />
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {challenges.length === 0 && (
                <div className="py-12 flex flex-col items-center justify-center text-center opacity-60">
                    <div className="p-6 bg-slate-100 rounded-full mb-4">
                        <TrophyIcon size={48} className="text-slate-400" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-600">No active challenges</h3>
                    <p className="text-slate-400 mt-2">Create a new challenge above to get started!</p>
                </div>
            )}
        </div>
    );
};

export default ChallengeDashboard;
