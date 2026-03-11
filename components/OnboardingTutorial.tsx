import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { db } from '../utils/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import {
    CheckCircle,
    Users,
    Trophy,
    LayoutDashboard,
    ArrowRight,
    X,
    Sparkles
} from 'lucide-react';
import confetti from 'canvas-confetti';

const OnboardingStep = ({
    title,
    description,
    icon: Icon,
    image,
    isActive
}: {
    title: string;
    description: string;
    icon: any;
    image?: string;
    isActive: boolean
}) => {
    if (!isActive) return null;

    return (
        <div className="flex flex-col items-center text-center animate-fade-in">
            <div className="w-20 h-20 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center mb-6 shadow-sm animate-bounce-subtle">
                <Icon size={40} strokeWidth={1.5} />
            </div>
            <h2 className="text-3xl font-black text-slate-800 mb-3 tracking-tight">{title}</h2>
            <p className="text-slate-500 text-lg leading-relaxed max-w-md mb-8">{description}</p>
            {image && (
                <div className="w-full h-48 bg-slate-100 rounded-xl mb-6 overflow-hidden border border-slate-100 shadow-inner flex items-center justify-center">
                    {/* Placeholder for future screenshots if needed, currently focusing on Iconic representations */}
                    <span className="text-slate-400 text-sm font-medium">Feature Preview</span>
                </div>
            )}
        </div>
    );
};

const OnboardingTutorial: React.FC = () => {
    const { user, userStats } = useAuth();
    const [step, setStep] = useState(0);
    const [isVisible, setIsVisible] = useState(true);

    if (!user || userStats?.hasSeenTutorial || !isVisible) return null;

    const steps = [
        {
            title: "Welcome to SimpleTasks!",
            description: "Your new productivity command center. Organizing your life has never been this simple, beautiful, and rewarding.",
            icon: Sparkles
        },
        {
            title: "Manage Your Tasks",
            description: "Create tasks, organize them with tags, set priorities, and track your progress daily. Subtasks help break down big goals.",
            icon: CheckCircle
        },
        {
            title: "Connect & Collaborate",
            description: "Create Groups to share tasks with friends, family, or colleagues. Work together and achieve more.",
            icon: Users
        },
        {
            title: "Level Up Your Life",
            description: "Earn XP for every task you complete. Maintain your streak, unlock levels, and earn prestigious certificates.",
            icon: Trophy
        },
        {
            title: "You're All Set!",
            description: "Explore the Dashboard, check your Calendar, and start collecting those wins. Let's get productive!",
            icon: LayoutDashboard
        }
    ];

    const handleNext = () => {
        if (step < steps.length - 1) {
            setStep(step + 1);
            if (step === steps.length - 2) {
                // Trigger confetti on last step
                confetti({
                    particleCount: 100,
                    spread: 70,
                    origin: { y: 0.6 }
                });
            }
        } else {
            handleComplete();
        }
    };

    const handleComplete = async () => {
        setIsVisible(false);
        if (user) {
            try {
                const userRef = doc(db, 'users', user.uid);
                await updateDoc(userRef, { hasSeenTutorial: true });
            } catch (error) {
                console.error("Error updating tutorial status:", error);
            }
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            {/* Backdrop */}
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity" />

            {/* Modal Card */}
            <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl p-8 md:p-12 relative z-10 flex flex-col items-center min-h-[500px] justify-between transition-all duration-300 transform scale-100">

                {/* Close Button (Optional if you want to allow skipping) */}
                <button
                    onClick={handleComplete}
                    className="absolute top-6 right-6 text-slate-300 hover:text-slate-500 transition-colors p-2"
                >
                    <X size={24} />
                </button>

                <div className="flex-1 flex items-center justify-center w-full">
                    <OnboardingStep
                        {...steps[step]}
                        isActive={true}
                    />
                </div>

                {/* Footer / Navigation */}
                <div className="w-full flex flex-col items-center gap-6">
                    {/* Dots Indicator */}
                    <div className="flex gap-2">
                        {steps.map((_, i) => (
                            <div
                                key={i}
                                className={`h-2 rounded-full transition-all duration-300 ${i === step ? 'w-8 bg-indigo-600' : 'w-2 bg-slate-200'
                                    }`}
                            />
                        ))}
                    </div>

                    <button
                        onClick={handleNext}
                        className="w-full py-4 bg-slate-900 hover:bg-black text-white rounded-2xl font-bold text-lg transition-all transform hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2 shadow-lg hover:shadow-xl"
                    >
                        {step === steps.length - 1 ? "Get Started" : "Continue"}
                        {step !== steps.length - 1 && <ArrowRight size={20} />}
                    </button>

                    {step < steps.length - 1 && (
                        <button
                            onClick={handleComplete}
                            className="text-slate-400 font-medium text-sm hover:text-slate-600 transition-colors"
                        >
                            Skip Tutorial
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default OnboardingTutorial;
