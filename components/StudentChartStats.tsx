import React from 'react';
import { TrendingUp, Target, Calendar, Flame } from 'lucide-react';

interface StudentChartStatsProps {
    totalTasks: number;
    overallCompletion: number;
    streak: number;
    todayCompletion: number;
    todayCompleted: number;
    bestDay: { day: string; percentage: number };
}

const StudentChartStats: React.FC<StudentChartStatsProps> = ({
    totalTasks,
    overallCompletion,
    streak,
    todayCompletion,
    todayCompleted,
    bestDay
}) => {
    const getStreakColor = () => {
        if (streak >= 7) return 'text-orange-500';
        if (streak >= 3) return 'text-yellow-500';
        return 'text-slate-400';
    };

    const getCompletionColor = (percentage: number) => {
        if (percentage >= 80) return 'text-green-600';
        if (percentage >= 60) return 'text-lime-600';
        if (percentage >= 40) return 'text-yellow-600';
        return 'text-orange-600';
    };

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {/* Overall Completion */}
            <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-2xl p-6 border border-blue-100 shadow-lg shadow-blue-100/50 relative overflow-hidden group hover:scale-[1.02] transition-transform">
                <div className="absolute top-0 right-0 w-24 h-24 bg-blue-200/30 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2"></div>
                <div className="relative z-10">
                    <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-black text-blue-900/60 uppercase tracking-wider">Overall</span>
                        <TrendingUp size={18} className="text-blue-500" />
                    </div>
                    <div className="flex items-baseline gap-2">
                        <span className={`text-4xl font-black ${getCompletionColor(overallCompletion)}`}>
                            {overallCompletion.toFixed(0)}%
                        </span>
                    </div>
                    <p className="text-xs text-blue-700 font-bold mt-1">This week's completion</p>
                </div>
            </div>

            {/* Streak */}
            <div className="bg-gradient-to-br from-orange-50 to-red-50 rounded-2xl p-6 border border-orange-100 shadow-lg shadow-orange-100/50 relative overflow-hidden group hover:scale-[1.02] transition-transform">
                <div className="absolute top-0 right-0 w-24 h-24 bg-orange-200/30 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2"></div>
                <div className="relative z-10">
                    <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-black text-orange-900/60 uppercase tracking-wider">Streak</span>
                        <Flame size={18} className={getStreakColor()} fill="currentColor" />
                    </div>
                    <div className="flex items-baseline gap-2">
                        <span className={`text-4xl font-black ${getStreakColor()}`}>
                            {streak}
                        </span>
                        <span className="text-sm font-bold text-orange-700">days</span>
                    </div>
                    <p className="text-xs text-orange-700 font-bold mt-1">
                        {streak === 0 ? 'Start your streak today!' : streak >= 7 ? '🔥 On fire!' : 'Keep it going!'}
                    </p>
                </div>
            </div>

            {/* Today's Progress */}
            <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-6 border border-green-100 shadow-lg shadow-green-100/50 relative overflow-hidden group hover:scale-[1.02] transition-transform">
                <div className="absolute top-0 right-0 w-24 h-24 bg-green-200/30 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2"></div>
                <div className="relative z-10">
                    <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-black text-green-900/60 uppercase tracking-wider">Today</span>
                        <Target size={18} className="text-green-500" />
                    </div>
                    <div className="flex items-baseline gap-2">
                        <span className="text-4xl font-black text-green-600">
                            {todayCompleted}
                        </span>
                        <span className="text-sm font-bold text-green-700">/ {totalTasks}</span>
                    </div>
                    <div className="mt-3">
                        <div className="h-2 bg-green-200 rounded-full overflow-hidden">
                            <div
                                className="h-full bg-gradient-to-r from-green-500 to-emerald-500 rounded-full transition-all duration-500"
                                style={{ width: `${todayCompletion}%` }}
                            ></div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Best Day */}
            <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-6 border border-purple-100 shadow-lg shadow-purple-100/50 relative overflow-hidden group hover:scale-[1.02] transition-transform">
                <div className="absolute top-0 right-0 w-24 h-24 bg-purple-200/30 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2"></div>
                <div className="relative z-10">
                    <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-black text-purple-900/60 uppercase tracking-wider">Best Day</span>
                        <Calendar size={18} className="text-purple-500" />
                    </div>
                    <div className="flex flex-col">
                        <span className="text-2xl font-black text-purple-600">
                            {bestDay.day}
                        </span>
                        <span className="text-lg font-bold text-purple-500">
                            {bestDay.percentage.toFixed(0)}%
                        </span>
                    </div>
                    <p className="text-xs text-purple-700 font-bold mt-1">Top performing day</p>
                </div>
            </div>
        </div>
    );
};

export default React.memo(StudentChartStats);
