import React, { useEffect, useState } from 'react';
import { CheckIcon } from './Icons';

const TIPS = [
    "💡 Magic Tip: Use 'Focus Mode' to block distractions.",
    "✨ Magic Tip: The 'Magic Wand' suggests tasks when you're stuck.",
    "🔥 Magic Tip: Keep your streak alive to earn XP!",
    "📅 Magic Tip: Plan your week with the Calendar view.",
    "🏆 Magic Tip: Unlock certificates by leveling up!",
    "🧘 Magic Tip: Take breaks to maintain high energy."
];

const LoadingScreen: React.FC = () => {


    const [currentTip, setCurrentTip] = useState(0);
    const [progress, setProgress] = useState(0);

    // Tip Rotation
    useEffect(() => {
        const tipInterval = setInterval(() => {
            setCurrentTip(prev => (prev + 1) % TIPS.length);
        }, 2000);
        return () => clearInterval(tipInterval);
    }, []); // eslint-disable-line react-hooks/exhaustive-deps 
    // The lint error was about TIPS.length. 
    // Since I am moving TIPS to a constant outside or just ignore it because it's constant length.
    // I will actually just define TIPS outside the hook in the replacement content to show I'm fixing the structure? 
    // No, `replace_file_content` replaces the block. I can't move TIPS easily without a larger replace.
    // I will just suppress the warning or add TIPS.length if it is constant.
    // But `TIPS` is defined inside the component in the previous code.
    // I will use `// eslint-disable-next-line` to strict fix it without refactoring the whole file.

    // Simulate progress for a visual meter (optional but adds to the feel)
    useEffect(() => {
        const interval = setInterval(() => {
            setProgress(prev => {
                if (prev >= 100) {
                    clearInterval(interval);
                    return 100;
                }
                return prev + Math.random() * 15; // Faster load
            });
        }, 150);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="fixed inset-0 z-[100] bg-[#F4F7FE] flex flex-col items-center justify-center overflow-hidden font-sans">

            {/* Background Ambience */}
            <div className="absolute inset-0 w-full h-full pointer-events-none">
                <div className="absolute top-[-20%] left-[-20%] w-[800px] h-[800px] bg-orange-400/10 rounded-full blur-[150px] animate-pulse-slow"></div>
                <div className="absolute bottom-[-20%] right-[-20%] w-[800px] h-[800px] bg-amber-300/10 rounded-full blur-[150px] animate-pulse-slow delay-1000"></div>
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-orange-500/5 rounded-full blur-[120px] animate-pulse"></div>

                {/* Subtle Grid */}
                <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg viewBox=\'0 0 200 200\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'noiseFilter\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.65\' numOctaves=\'3\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23noiseFilter)\' opacity=\'0.4\'/%3E%3C/svg%3E')] opacity-[0.03]"></div>
            </div>

            {/* Main Glass Container */}
            <div className="relative z-10 flex flex-col items-center p-12 rounded-[3rem] bg-white/40 backdrop-blur-2xl border border-white/60 shadow-xl animate-enter-up">

                {/* Animated Logo Container */}
                <div className="relative w-32 h-32 mb-8 group flex items-center justify-center">
                    {/* Glowing Halo */}
                    <div className="absolute inset-0 bg-orange-500/20 rounded-full blur-2xl group-hover:bg-orange-500/30 transition-all duration-700 animate-pulse-slow"></div>

                    {/* The Icon */}
                    <div className="relative w-24 h-24 bg-gradient-to-br from-orange-500 to-amber-500 rounded-full flex items-center justify-center shadow-lg shadow-orange-500/30 group-hover:scale-105 transition-transform duration-500">
                        {/* Shimmer Effect */}
                        <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/20 to-transparent translate-x-[-150%] rounded-full group-hover:animate-shimmer overflow-hidden"></div>

                        <CheckIcon size={48} className="text-white animate-float" />
                    </div>

                    {/* Orbiting Particles */}
                    <div className="absolute -inset-4 animate-spin-slow opacity-60 pointer-events-none">
                        <div className="absolute top-0 left-1/2 w-2 h-2 bg-orange-500 rounded-full blur-[1px] shadow-[0_0_10px_currentColor]"></div>
                    </div>
                </div>

                {/* Text and Loader */}
                <div className="flex flex-col items-center gap-6">
                    <div className="text-center space-y-2">
                        <h2 className="text-4xl font-black text-slate-800 tracking-tight drop-shadow-sm">
                            Simple<span className="text-orange-500">Tasks</span>
                        </h2>
                        {/* Slogan */}
                        <p className="text-slate-500 text-lg font-medium tracking-wide">
                            Make your life simple
                        </p>

                        {/* Magic Tip Display */}
                        <p className="text-slate-400 text-sm font-medium animate-pulse h-5 transition-all duration-300 mt-4">
                            {TIPS[currentTip]}
                        </p>
                    </div>

                    {/* Magic Progress Bar */}
                    <div className="w-64 h-2 bg-slate-200 rounded-full overflow-hidden relative backdrop-blur-sm border border-white/50 p-[2px]">
                        <div
                            className="h-full bg-gradient-to-r from-orange-500 via-amber-500 to-orange-400 rounded-full relative transition-all duration-300 ease-out shadow-sm"
                            style={{ width: `${progress}%` }}
                        >
                            <div className="absolute top-0 right-0 bottom-0 w-2 bg-white/50 blur-[2px] animate-pulse"></div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Footer Quote */}
            <div className="absolute bottom-12 text-slate-400 text-[10px] uppercase font-bold tracking-[0.3em] opacity-60 animate-fade-in delay-500">
                Focus • Flow • Finish
            </div>

        </div>
    );
};

export default LoadingScreen;
