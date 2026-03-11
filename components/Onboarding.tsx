import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { db } from '../utils/firebase';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { RocketIcon, StarIcon, ShieldIcon, UserIcon } from './Icons';

interface OnboardingProps {
    onComplete: () => void;
}

const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
    const { user } = useAuth();
    const [step, setStep] = useState(1);
    const [role, setRole] = useState('');
    const [goal, setGoal] = useState('');
    const [loading, setLoading] = useState(false);

    const handleFinish = async () => {
        if (!user) return;
        setLoading(true);
        try {
            await setDoc(doc(db, 'users', user.uid), {
                role,
                goal,
                email: user.email,
                displayName: user.displayName,
                photoURL: user.photoURL,
                onboardedAt: serverTimestamp(),
                createdAt: serverTimestamp() // Assuming first time
            }, { merge: true });
            onComplete();
        } catch (error) {
            console.error("Error saving profile:", error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/90 backdrop-blur-xl animate-fade-in font-sans">
            <div className="w-full max-w-lg p-10 mx-4 bg-white/5 backdrop-blur-2xl border border-white/10 rounded-[2.5rem] shadow-[0_0_50px_-12px_rgba(0,0,0,0.5)] relative overflow-hidden animate-enter-up">

                {/* Ambient Bg */}
                <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/20 blur-[100px] rounded-full pointer-events-none animate-pulse-slow"></div>
                <div className="absolute bottom-0 left-0 w-80 h-80 bg-violet-500/20 blur-[100px] rounded-full pointer-events-none animate-pulse-slow delay-1000"></div>

                {/* Subtle Grain */}
                <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg viewBox=\'0 0 200 200\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'noiseFilter\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.65\' numOctaves=\'3\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23noiseFilter)\' opacity=\'0.4\'/%3E%3C/svg%3E')] opacity-[0.03]"></div>

                <div className="relative z-10">
                    <h2 className="text-4xl font-black text-center text-white mb-3 tracking-tight drop-shadow-sm">
                        {step === 1 ? "Tell us about yourself" : "What is your main focus?"}
                    </h2>
                    <p className="text-center text-slate-400 mb-10 text-lg font-medium">
                        {step === 1 ? "Help us personalize your experience." : "We'll optimize your workspace for this."}
                    </p>

                    {step === 1 && (
                        <div className="grid grid-cols-2 gap-4 animate-enter">
                            {['Student', 'Professional', 'Freelancer', 'Creative'].map((r) => (
                                <button
                                    key={r}
                                    onClick={() => setRole(r)}
                                    className={`p-6 rounded-2xl border transition-all duration-300 text-left group relative overflow-hidden
                    ${role === r
                                            ? 'bg-gradient-to-br from-indigo-500 to-indigo-600 border-indigo-400 shadow-xl shadow-indigo-500/30 scale-[1.02]'
                                            : 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20 hover:scale-[1.02]'}`}
                                >
                                    <div className="relative z-10">
                                        <UserIcon size={24} className={`mb-3 ${role === r ? 'text-white' : 'text-indigo-400 group-hover:text-indigo-300'}`} />
                                        <span className={`block font-bold text-lg ${role === r ? 'text-white' : 'text-slate-200'}`}>{r}</span>
                                    </div>
                                    {role === r && <div className="absolute inset-0 bg-white/20 blur-xl"></div>}
                                </button>
                            ))}
                        </div>
                    )}

                    {step === 2 && (
                        <div className="grid grid-cols-1 gap-4 animate-enter">
                            {[
                                { id: 'Productivity', icon: RocketIcon, desc: 'Get more things done efficiently' },
                                { id: 'Study', icon: StarIcon, desc: 'Focus on learning and academics' },
                                { id: 'Organization', icon: ShieldIcon, desc: 'Keep my life structured and safe' },
                            ].map((g) => (
                                <button
                                    key={g.id}
                                    onClick={() => setGoal(g.id)}
                                    className={`p-5 rounded-3xl border transition-all duration-300 flex items-center gap-5 text-left group relative overflow-hidden
                    ${goal === g.id
                                            ? 'bg-gradient-to-br from-purple-500 to-purple-600 border-purple-400 shadow-xl shadow-purple-500/30 scale-[1.02]'
                                            : 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20 hover:scale-[1.01]'}`}
                                >
                                    <div className={`p-3.5 rounded-2xl shadow-inner ${goal === g.id ? 'bg-white/20 text-white' : 'bg-white/5 text-purple-400 group-hover:text-purple-300'}`}>
                                        <g.icon size={26} />
                                    </div>
                                    <div className="relative z-10">
                                        <span className={`block font-black text-lg ${goal === g.id ? 'text-white' : 'text-slate-200'}`}>{g.id}</span>
                                        <span className={`text-sm font-medium ${goal === g.id ? 'text-purple-100' : 'text-slate-400'}`}>{g.desc}</span>
                                    </div>
                                </button>
                            ))}
                        </div>
                    )}

                    <div className="mt-10 flex justify-end gap-4">
                        {step === 2 && (
                            <button
                                onClick={() => setStep(1)}
                                className="px-6 py-3.5 rounded-xl font-bold text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
                            >
                                Back
                            </button>
                        )}

                        {step === 1 ? (
                            <button
                                onClick={() => setStep(2)}
                                disabled={!role}
                                className="w-full sm:w-auto px-10 py-3.5 rounded-xl font-black bg-white text-slate-900 hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-white/10 hover:shadow-white/20 active:scale-95"
                            >
                                Next Step
                            </button>
                        ) : (
                            <button
                                onClick={handleFinish}
                                disabled={!goal || loading}
                                className="w-full sm:w-auto px-10 py-3.5 rounded-xl font-black bg-gradient-to-r from-theme-primary to-theme-accent text-white hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-theme-primary/30 flex items-center gap-2 hover:scale-105 active:scale-95"
                            >
                                {loading ? 'Setting up...' : 'Get Started'}
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Onboarding;
