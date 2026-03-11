import React from 'react';
import { LineChart, Line, ResponsiveContainer } from 'recharts';


interface AdminStatsProps {
    stats: {
        totalUsers: number;
        totalTasks: number;
    };
}

const Sparkline = ({ data, color }: { data: number[], color: string }) => (
    <div className="absolute bottom-0 left-0 right-0 h-16 opacity-20 pointer-events-none">
        <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data.map((val, i) => ({ i, val }))}>
                <Line type="monotone" dataKey="val" stroke={color} strokeWidth={2} dot={false} />
            </LineChart>
        </ResponsiveContainer>
    </div>
);

const AdminStats: React.FC<AdminStatsProps> = ({ stats }) => {

    const sparkData1 = [5, 8, 12, 10, 15, 20, 25];
    const sparkData2 = [20, 18, 25, 30, 28, 35, 40];
    const sparkData3 = [10, 12, 15, 14, 18, 16, 22];

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {/* Total Users */}
            <div className="bg-white border border-orange-100 rounded-2xl p-6 backdrop-blur-xl relative overflow-hidden group hover:border-orange-200 hover:shadow-lg hover:shadow-orange-100/50 transition-all">
                <Sparkline data={sparkData1} color="#10b981" />
                <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-110 transition-transform duration-500">
                    <svg xmlns="http://www.w3.org/2000/svg" width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-slate-900"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M22 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
                </div>
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 relative z-10">Total Users</h3>
                <div className="flex items-end gap-3 relative z-10">
                    <p className="text-4xl font-black text-slate-900">{stats.totalUsers}</p>
                    <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full mb-1 border border-emerald-200">+12%</span>
                </div>
            </div>

            {/* Total Tasks */}
            <div className="bg-white border border-orange-100 rounded-2xl p-6 backdrop-blur-xl relative overflow-hidden group hover:border-orange-200 hover:shadow-lg hover:shadow-orange-100/50 transition-all">
                <Sparkline data={sparkData2} color="#f97316" />
                <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-110 transition-transform duration-500">
                    <svg xmlns="http://www.w3.org/2000/svg" width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-orange-500"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline></svg>
                </div>
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 relative z-10">Total Tasks</h3>
                <div className="flex items-end gap-3 relative z-10">
                    <p className="text-4xl font-black text-orange-600">{stats.totalTasks}</p>
                    <span className="text-[10px] font-bold text-orange-600 bg-orange-50 px-2 py-1 rounded-full mb-1 border border-orange-200">+5%</span>
                </div>
            </div>

            {/* Active Sessions (Mock) */}
            <div className="bg-white border border-orange-100 rounded-2xl p-6 backdrop-blur-xl relative overflow-hidden group hover:border-orange-200 hover:shadow-lg hover:shadow-orange-100/50 transition-all">
                <Sparkline data={sparkData3} color="#3b82f6" />
                <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-110 transition-transform duration-500">
                    <svg xmlns="http://www.w3.org/2000/svg" width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-blue-500"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                </div>
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 relative z-10">Active Now</h3>
                <div className="flex items-end gap-3 relative z-10">
                    <p className="text-4xl font-black text-blue-500">24</p>
                    <span className="text-[10px] font-bold text-slate-600 bg-slate-100 px-2 py-1 rounded-full mb-1 border border-slate-200">Live</span>
                </div>
            </div>
        </div>
    );
};

export default AdminStats;
