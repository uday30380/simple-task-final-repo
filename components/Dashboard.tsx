import React from 'react';
import { Task } from '../types';

interface DashboardProps {
  tasks: Task[];
}

const Dashboard: React.FC<DashboardProps> = ({ tasks }) => {
  const total = tasks.length;
  const completed = tasks.filter(t => t.completed).length;
  const pending = total - completed;

  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

  // SVG Configuration
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (completionRate / 100) * circumference;

  return (
    <div className="bg-white/60 backdrop-blur-2xl rounded-[30px] p-6 shadow-xl shadow-indigo-500/5 border border-white/60 relative overflow-hidden group">
      <div className="absolute top-0 right-0 w-32 h-32 bg-theme-primary/10 rounded-full blur-[50px] pointer-events-none transition-transform group-hover:scale-150 duration-700"></div>

      <h3 className="text-lg font-black text-slate-800 mb-4 tracking-tight relative z-10">Task Status</h3>

      <div className="flex items-center justify-between gap-6 relative z-10">
        {/* Stats Column */}
        <div className="flex-1 space-y-4">
          <div className="flex items-center justify-between p-2 rounded-xl hover:bg-white/50 transition-colors">
            <div className="flex items-center gap-3">
              <span className="w-2.5 h-2.5 rounded-full bg-theme-primary shadow-[0_0_8px_rgba(var(--theme-primary),0.6)]"></span>
              <span className="text-sm font-bold text-slate-500">Completed</span>
            </div>
            <span className="font-black text-slate-800">{completed}</span>
          </div>
          <div className="flex items-center justify-between p-2 rounded-xl hover:bg-white/50 transition-colors">
            <div className="flex items-center gap-3">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.5)]"></span>
              <span className="text-sm font-bold text-slate-500">In Progress</span>
            </div>
            <span className="font-black text-slate-800">{pending}</span>
          </div>
          <div className="flex items-center justify-between p-2 rounded-xl hover:bg-white/50 transition-colors">
            <div className="flex items-center gap-3">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-200"></span>
              <span className="text-sm font-bold text-slate-400">Total</span>
            </div>
            <span className="font-black text-slate-800">{total}</span>
          </div>
        </div>

        {/* Clean Donut Chart */}
        <div className="relative w-32 h-32 flex-shrink-0 group/chart cursor-pointer">
          <div className="absolute inset-0 bg-theme-primary/5 rounded-full blur-xl scale-75 group-hover/chart:scale-110 transition-transform duration-500"></div>
          <svg className="w-full h-full transform -rotate-90 relative z-10">
            <circle
              cx="50%"
              cy="50%"
              r={radius}
              stroke="#F1F5F9"
              strokeWidth="12"
              fill="transparent"
            />
            <circle
              cx="50%"
              cy="50%"
              r={radius}
              stroke="#6366F1"
              strokeWidth="12"
              fill="transparent"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              className="transition-all duration-1000 ease-[cubic-bezier(0.34,1.56,0.64,1)] drop-shadow-lg text-theme-primary"
              style={{ stroke: 'var(--theme-primary, #6366F1)' }}
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center flex-col">
            <span className="text-3xl font-black text-slate-800 group-hover/chart:scale-110 transition-transform">{completionRate}%</span>
          </div>
        </div>
      </div>
    </div>
  );
};



export default Dashboard;