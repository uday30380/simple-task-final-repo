import React, { useMemo } from 'react';
import { UserData } from '../../types';
import {
    AreaChart,
    Area,
    XAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    BarChart,
    Bar,
    Cell
} from 'recharts';

interface AnalyticsProps {
    users: UserData[];
    metrics: {
        totalTasks: number;
    }
}

const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-slate-900 border border-slate-700 p-3 rounded-xl shadow-xl">
                <p className="text-slate-400 text-xs mb-1">{label}</p>
                <p className="text-white font-bold text-lg">
                    {payload[0].value}
                </p>
            </div>
        );
    }
    return null;
};

const Analytics: React.FC<AnalyticsProps> = ({ users }) => {

    // Derived Metrics
    const activeUsers = users.length; // Simply total for now

    // Mock Data Generator for Charts
    const generateTrendData = (length: number, base: number, volatility: number) => {
        return Array.from({ length }, (_, i) => {
            const noise = Math.random() * volatility - (volatility / 2);
            return {
                name: `Day ${i + 1}`,
                value: Math.floor(Math.max(0, base + (i * (base * 0.05)) + noise)),
            };
        });
    };

    const userGrowthData = useMemo(() => generateTrendData(7, 50, 10), []);
    const newSignupsData = useMemo(() => generateTrendData(7, 10, 5), []);
    const retentionData = [
        { name: 'Week 1', value: 100 },
        { name: 'Week 2', value: 85 },
        { name: 'Week 3', value: 70 },
        { name: 'Week 4', value: 65 },
        { name: 'Week 5', value: 60 },
        { name: 'Week 6', value: 58 },
    ];

    return (
        <div className="space-y-6 animate-fade-in max-w-7xl mx-auto">

            {/* Top Cards with Charts */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Active Users Chart */}
                <div className="bg-slate-900/50 border border-slate-800 rounded-3xl p-6 relative overflow-hidden backdrop-blur-xl">
                    <div className="flex items-start justify-between mb-6">
                        <div>
                            <h3 className="text-slate-500 font-bold uppercase tracking-wider text-xs mb-1">Daily Active Users</h3>
                            <div className="flex items-end gap-3">
                                <span className="text-4xl font-black text-white">{Math.floor(activeUsers * 0.4)}</span>
                                <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded-full mb-1">+12%</span>
                            </div>
                        </div>
                    </div>
                    <div className="h-[200px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={userGrowthData}>
                                <defs>
                                    <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#FF8800" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#FF8800" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#ffffff20', strokeWidth: 2 }} />
                                <Area
                                    type="monotone"
                                    dataKey="value"
                                    stroke="#FF8800"
                                    strokeWidth={3}
                                    fillOpacity={1}
                                    fill="url(#colorUsers)"
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* New Signups Chart */}
                <div className="bg-slate-900/50 border border-slate-800 rounded-3xl p-6 relative overflow-hidden backdrop-blur-xl">
                    <div className="flex items-start justify-between mb-6">
                        <div>
                            <h3 className="text-slate-500 font-bold uppercase tracking-wider text-xs mb-1">New Signups (7d)</h3>
                            <div className="flex items-end gap-3">
                                <span className="text-4xl font-black text-white">{Math.floor(users.length * 0.15)}</span>
                                <span className="text-xs font-bold text-orange-400 bg-orange-500/10 px-2 py-1 rounded-full mb-1">+8%</span>
                            </div>
                        </div>
                    </div>
                    <div className="h-[200px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={newSignupsData}>
                                <defs>
                                    <linearGradient id="colorSignups" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#FFAA44" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#FFAA44" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#ffffff20', strokeWidth: 2 }} />
                                <Area
                                    type="monotone"
                                    dataKey="value"
                                    stroke="#FFAA44"
                                    strokeWidth={3}
                                    fillOpacity={1}
                                    fill="url(#colorSignups)"
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* Retention Bar Chart */}
            <div className="bg-slate-900/50 border border-slate-800 rounded-3xl p-8 backdrop-blur-xl">
                <h3 className="text-xl font-bold text-white mb-6">User Retention Cohorts</h3>
                <div className="h-[250px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={retentionData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} vertical={false} />
                            <XAxis
                                dataKey="name"
                                axisLine={false}
                                tickLine={false}
                                tick={{ fill: '#94a3b8', fontSize: 12 }}
                                dy={10}
                            />
                            <Tooltip
                                cursor={{ fill: '#ffffff10' }}
                                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#fff' }}
                                itemStyle={{ color: '#fff' }}
                            />
                            <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                                {retentionData.map((_, index) => (
                                    <Cell key={`cell-${index}`} fill={`rgba(99, 102, 241, ${1 - (index * 0.1)})`} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
};

export default Analytics;
