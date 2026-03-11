import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface WeeklyProgressChartProps {
    weeklyData: Array<{
        day: string;
        completion: number;
        completed: number;
        total: number;
    }>;
}

// Custom tooltip
const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
        const data = payload[0].payload;
        return (
            <div className="bg-slate-800 px-4 py-2 rounded-xl shadow-xl border border-slate-600">
                <p className="text-white font-bold text-sm">{data.day}</p>
                <p className="text-slate-300 text-xs">
                    {data.completed}/{data.total} tasks
                </p>
                <p className="text-theme-primary font-bold text-sm">
                    {data.completion.toFixed(0)}%
                </p>
            </div>
        );
    }
    return null;
};

const WeeklyProgressChart: React.FC<WeeklyProgressChartProps> = ({ weeklyData }) => {
    // Color coding based on completion percentage
    const getBarColor = (percentage: number) => {
        if (percentage >= 80) return '#10b981'; // Green - Excellent
        if (percentage >= 60) return '#84cc16'; // Lime - Good
        if (percentage >= 40) return '#eab308'; // Yellow - Fair
        if (percentage >= 20) return '#f97316'; // Orange - Needs Work
        return '#ef4444'; // Red - Poor
    };

    return (
        <div className="bg-white rounded-[2rem] p-6 md:p-8 shadow-xl shadow-slate-200/50 border border-slate-100">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h3 className="text-lg font-black text-slate-800">Weekly Progress</h3>
                    <p className="text-xs text-slate-500 font-bold">Your completion rate this week</p>
                </div>
                <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
                    <div className="flex items-center gap-1">
                        <div className="w-3 h-3 rounded bg-green-500"></div>
                        <span>80%+</span>
                    </div>
                    <div className="flex items-center gap-1">
                        <div className="w-3 h-3 rounded bg-yellow-500"></div>
                        <span>40-79%</span>
                    </div>
                    <div className="flex items-center gap-1">
                        <div className="w-3 h-3 rounded bg-red-500"></div>
                        <span>&lt;40%</span>
                    </div>
                </div>
            </div>

            <ResponsiveContainer width="100%" height={250}>
                <BarChart data={weeklyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis
                        dataKey="day"
                        tick={{ fill: '#64748b', fontSize: 12, fontWeight: 'bold' }}
                        axisLine={{ stroke: '#e2e8f0' }}
                    />
                    <YAxis
                        tick={{ fill: '#64748b', fontSize: 12, fontWeight: 'bold' }}
                        axisLine={{ stroke: '#e2e8f0' }}
                        label={{ value: 'Completion %', angle: -90, position: 'insideLeft', style: { fill: '#64748b', fontWeight: 'bold', fontSize: 12 } }}
                    />
                    <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255, 136, 0, 0.1)' }} />
                    <Bar
                        dataKey="completion"
                        radius={[8, 8, 0, 0]}
                        animationDuration={1000}
                    >
                        {weeklyData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={getBarColor(entry.completion)} />
                        ))}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
};

export default React.memo(WeeklyProgressChart);
