import React, { useState, useEffect } from 'react';
import { ServerIcon, CpuIcon, ActivityIcon, WifiIcon, DatabaseIcon } from '../Icons';
import { PieChart, Pie, Cell, ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip } from 'recharts';

const SystemHealth: React.FC = () => {
    // Mock Data State
    const [metrics, setMetrics] = useState({
        cpu: 45,
        memory: 62,
        serverLoad: 38,
        latency: 24,
        requests: 1205
    });

    const [history, setHistory] = useState<{ time: string, load: number }[]>([]);

    useEffect(() => {
        const interval = setInterval(() => {
            const now = new Date();
            const timeStr = `${now.getHours()}:${now.getMinutes()}:${now.getSeconds()}`;
            const newLoad = Math.floor(Math.random() * 30) + 20;

            setMetrics(prev => ({
                cpu: Math.floor(Math.random() * 20) + 30, // 30-50%
                memory: Math.floor(Math.random() * 10) + 60, // 60-70%
                serverLoad: newLoad,
                latency: Math.floor(Math.random() * 10) + 20, // 20-30ms
                requests: prev.requests + Math.floor(Math.random() * 5)
            }));

            setHistory(prev => {
                const newHistory = [...prev, { time: timeStr, load: newLoad }];
                if (newHistory.length > 20) newHistory.shift();
                return newHistory;
            });

        }, 2000);

        return () => clearInterval(interval);
    }, []);



    return (
        <div className="space-y-6 animate-fade-in">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* CPU Widget */}
                <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-xl shadow-slate-200/50">
                    <div className="flex justify-between items-start mb-4">
                        <div className="p-2 bg-orange-50 text-orange-500 rounded-lg">
                            <CpuIcon size={20} />
                        </div>
                        <span className="text-xs font-bold text-slate-400">CPU LOAD</span>
                    </div>
                    <div className="flex items-center justify-between">
                        <div className="h-16 w-16 relative">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={[{ value: metrics.cpu }, { value: 100 - metrics.cpu }]}
                                        innerRadius={25}
                                        outerRadius={32}
                                        startAngle={90}
                                        endAngle={-270}
                                        dataKey="value"
                                        stroke="none"
                                    >
                                        <Cell fill="#f97316" />
                                        <Cell fill="#f1f5f9" />
                                    </Pie>
                                </PieChart>
                            </ResponsiveContainer>
                            <div className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-slate-700">
                                {metrics.cpu}%
                            </div>
                        </div>
                        <div className="text-right">
                            <p className="text-2xl font-black text-slate-800">{metrics.cpu}%</p>
                            <p className="text-[10px] text-slate-400">4 Cores Active</p>
                        </div>
                    </div>
                </div>

                {/* Memory Widget */}
                <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-xl shadow-slate-200/50">
                    <div className="flex justify-between items-start mb-4">
                        <div className="p-2 bg-purple-50 text-purple-500 rounded-lg">
                            <ServerIcon size={20} />
                        </div>
                        <span className="text-xs font-bold text-slate-400">MEMORY</span>
                    </div>
                    <div className="flex items-center justify-between">
                        <div className="h-16 w-16 relative">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={[{ value: metrics.memory }, { value: 100 - metrics.memory }]}
                                        innerRadius={25}
                                        outerRadius={32}
                                        startAngle={90}
                                        endAngle={-270}
                                        dataKey="value"
                                        stroke="none"
                                    >
                                        <Cell fill="#a855f7" />
                                        <Cell fill="#f1f5f9" />
                                    </Pie>
                                </PieChart>
                            </ResponsiveContainer>
                            <div className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-slate-700">
                                {metrics.memory}%
                            </div>
                        </div>
                        <div className="text-right">
                            <p className="text-2xl font-black text-slate-800">{metrics.memory}%</p>
                            <p className="text-[10px] text-slate-400">12GB / 16GB</p>
                        </div>
                    </div>
                </div>

                {/* Latency Widget */}
                <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-xl shadow-slate-200/50">
                    <div className="flex justify-between items-start mb-4">
                        <div className="p-2 bg-emerald-50 text-emerald-500 rounded-lg">
                            <WifiIcon size={20} />
                        </div>
                        <span className="text-xs font-bold text-slate-400">LATENCY</span>
                    </div>
                    <div className="mt-2">
                        <p className="text-3xl font-black text-slate-800">{metrics.latency}<span className="text-sm font-normal text-slate-400 ml-1">ms</span></p>
                        <div className="w-full bg-slate-100 h-1.5 rounded-full mt-3 overflow-hidden">
                            <div className="h-full bg-emerald-500 rounded-full transition-all duration-500" style={{ width: `${(metrics.latency / 100) * 100}%` }}></div>
                        </div>
                        <p className="text-[10px] text-emerald-600 mt-2 flex items-center gap-1">
                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                            Excellent Connection
                        </p>
                    </div>
                </div>

                {/* Requests Widget */}
                <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-xl shadow-slate-200/50">
                    <div className="flex justify-between items-start mb-4">
                        <div className="p-2 bg-blue-50 text-blue-500 rounded-lg">
                            <DatabaseIcon size={20} />
                        </div>
                        <span className="text-xs font-bold text-slate-400">REQUESTS</span>
                    </div>
                    <div className="mt-2">
                        <p className="text-3xl font-black text-slate-800">{metrics.requests.toLocaleString()}</p>
                        <p className="text-[10px] text-slate-400 mt-1">Total database reads</p>
                    </div>
                </div>
            </div>

            {/* Load History Chart */}
            <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-xl shadow-slate-200/50 h-64">
                <h3 className="text-sm font-bold text-slate-700 mb-4 flex items-center gap-2">
                    <ActivityIcon size={16} className="text-orange-500" />
                    Real-time Server Load
                </h3>
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={history}>
                        <XAxis dataKey="time" hide />
                        <YAxis hide domain={[0, 100]} />
                        <Tooltip
                            contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                            itemStyle={{ color: '#64748b', fontSize: '12px' }}
                        />
                        <Line
                            type="monotone"
                            dataKey="load"
                            stroke="#f97316"
                            strokeWidth={3}
                            dot={false}
                            animationDuration={300}
                        />
                    </LineChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

export default SystemHealth;
