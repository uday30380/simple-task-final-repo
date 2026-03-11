import React from 'react';
import { useAuth } from '../context/AuthContext';
import { ZapIcon } from './Icons';
import ActivityHeatmap from './ActivityHeatmap';

const GamificationStats: React.FC = () => {
    const { userStats } = useAuth();

    if (!userStats) return null;

    const { level, xp, streak } = userStats;
    const nextLevelXp = level * 100;
    const currentLevelProgress = xp % 100;
    const progressPercent = (currentLevelProgress / 100) * 100;

    return (
        <div className="bg-white rounded-[30px] p-6 border border-slate-100 shadow-sm relative overflow-hidden group hover:shadow-md transition-all space-y-6">
            {/* Ambient Background */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-theme-primary/5 blur-[50px] rounded-full pointer-events-none group-hover:bg-theme-primary/10 transition-all"></div>

            <div className="relative z-10">
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-theme-primary/10 rounded-2xl flex items-center justify-center text-theme-primary font-black text-xl animate-bounce-slow">
                            {level}
                        </div>
                        <div>
                            <h3 className="text-sm font-bold text-slate-800">Level {level}</h3>
                            <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">Explorer</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-1.5 bg-orange-50 px-2.5 py-1 rounded-full border border-orange-100 text-orange-500">
                        <ZapIcon size={14} className="fill-orange-500" />
                        <span className="text-xs font-black">{streak}</span>
                        <span className="text-[10px] font-bold uppercase opacity-80">Day Streak</span>
                    </div>
                </div>

                {/* XP Bar */}
                <div className="relative">
                    <div className="flex justify-between text-xs font-bold text-slate-400 mb-1.5">
                        <span>{xp} XP</span>
                        <span>{nextLevelXp} XP</span>
                    </div>
                    <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div
                            className="h-full bg-gradient-to-r from-orange-500 to-amber-500 rounded-full transition-all duration-1000 ease-out shadow-[0_0_10px_rgba(249,115,22,0.3)] relative"
                            style={{ width: `${progressPercent}%` }}
                        >
                            <div className="absolute inset-0 bg-white/20 animate-pulse-slow"></div>
                        </div>
                    </div>
                    <p className="text-[10px] text-slate-400 mt-2 text-right">
                        {100 - currentLevelProgress} XP to next level
                    </p>
                </div>
            </div>

            {/* Heatmap Section */}
            <div className="relative z-10 border-t border-slate-100 pt-4">
                <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-3">Activity Log</h4>
                <ActivityHeatmap />
            </div>
        </div>
    );
};

export default GamificationStats;
