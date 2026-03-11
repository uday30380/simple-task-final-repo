import React from 'react';
import { Check } from 'lucide-react';

interface TaskPerformance {
    id: string;
    label: string;
    icon: any;
    color: string;
    bg: string;
    completed: number;
    total: number;
    percentage: number;
}

interface TaskPerformanceGridProps {
    tasks: TaskPerformance[];
}

const TaskPerformanceGrid: React.FC<TaskPerformanceGridProps> = ({ tasks }) => {
    const getPerformanceColor = (percentage: number) => {
        if (percentage >= 80) return { bg: 'bg-green-100', text: 'text-green-700', ring: 'ring-green-500' };
        if (percentage >= 60) return { bg: 'bg-lime-100', text: 'text-lime-700', ring: 'ring-lime-500' };
        if (percentage >= 40) return { bg: 'bg-yellow-100', text: 'text-yellow-700', ring: 'ring-yellow-500' };
        if (percentage >= 20) return { bg: 'bg-orange-100', text: 'text-orange-700', ring: 'ring-orange-500' };
        return { bg: 'bg-red-100', text: 'text-red-700', ring: 'ring-red-500' };
    };

    // Sort by completion percentage descending
    const sortedTasks = [...tasks].sort((a, b) => b.percentage - a.percentage);

    return (
        <div className="bg-white rounded-[2rem] p-6 md:p-8 shadow-xl shadow-slate-200/50 border border-slate-100">
            <div className="mb-6">
                <h3 className="text-lg font-black text-slate-800">Task Performance</h3>
                <p className="text-xs text-slate-500 font-bold">How well you're doing with each task</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {sortedTasks.map((task) => {
                    const IconComponent = typeof task.icon === 'string' ? Check : task.icon;
                    const colors = getPerformanceColor(task.percentage);
                    const circumference = 2 * Math.PI * 36; // radius = 36
                    const offset = circumference - (task.percentage / 100) * circumference;

                    return (
                        <div
                            key={task.id}
                            className="flex items-center gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200 hover:border-theme-primary/30 hover:shadow-md transition-all group"
                        >
                            {/* Circular Progress */}
                            <div className="relative w-20 h-20 flex-shrink-0">
                                <svg className="w-20 h-20 transform -rotate-90">
                                    {/* Background circle */}
                                    <circle
                                        cx="40"
                                        cy="40"
                                        r="36"
                                        stroke="currentColor"
                                        strokeWidth="6"
                                        fill="none"
                                        className="text-slate-200"
                                    />
                                    {/* Progress circle */}
                                    <circle
                                        cx="40"
                                        cy="40"
                                        r="36"
                                        stroke="currentColor"
                                        strokeWidth="6"
                                        fill="none"
                                        strokeDasharray={circumference}
                                        strokeDashoffset={offset}
                                        className={colors.text}
                                        strokeLinecap="round"
                                        style={{ transition: 'stroke-dashoffset 0.5s ease' }}
                                    />
                                </svg>
                                {/* Center icon/percentage */}
                                <div className="absolute inset-0 flex flex-col items-center justify-center">
                                    <span className={`text-sm font-black ${colors.text}`}>
                                        {task.percentage.toFixed(0)}%
                                    </span>
                                </div>
                            </div>

                            {/* Task Info */}
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-1">
                                    <div className={`p-1.5 rounded-lg ${task.bg}`}>
                                        <IconComponent size={14} className={task.color} strokeWidth={2.5} />
                                    </div>
                                    <span className="text-sm font-bold text-slate-700 truncate">{task.label}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="text-xs font-bold text-slate-500">
                                        {task.completed}/{task.total} days
                                    </span>
                                    {task.percentage === 100 && (
                                        <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-black">
                                            Perfect!
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {sortedTasks.length === 0 && (
                <div className="text-center py-12 text-slate-400">
                    <p className="font-bold">No tasks selected yet</p>
                    <p className="text-xs">Select tasks to see your performance</p>
                </div>
            )}
        </div>
    );
};

export default React.memo(TaskPerformanceGrid);
