import React from 'react';
import { ActivityIcon, UploadIcon } from '../Icons';

const SystemReports: React.FC = () => {
    return (
        <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800">System Reports</h2>
                    <p className="text-slate-500">Generate and download system activity reports.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* User Report */}
                <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex flex-col justify-between h-48">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 bg-blue-50 rounded-lg text-blue-500">
                                <ActivityIcon size={24} />
                            </div>
                            <h3 className="text-lg font-bold text-slate-800">User Activity Report</h3>
                        </div>
                        <p className="text-sm text-slate-500">
                            Detailed breakdown of user signups, logins, and task completion metrics.
                        </p>
                    </div>
                    <button className="flex items-center justify-center gap-2 w-full py-3 bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold rounded-xl border border-slate-200 transition-colors">
                        <UploadIcon size={18} className="rotate-180" />
                        Download PDF
                    </button>
                </div>

                {/* Financial Report (Mock) */}
                <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex flex-col justify-between h-48 opacity-60">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 bg-emerald-50 rounded-lg text-emerald-500">
                                <ActivityIcon size={24} />
                            </div>
                            <h3 className="text-lg font-bold text-slate-800">Financial Overview</h3>
                        </div>
                        <p className="text-sm text-slate-500">
                            Subscription revenue and transaction history (Coming Soon).
                        </p>
                    </div>
                    <button disabled className="flex items-center justify-center gap-2 w-full py-3 bg-slate-50 text-slate-400 font-bold rounded-xl border border-slate-200 cursor-not-allowed">
                        Coming Soon
                    </button>
                </div>
            </div>
        </div>
    );
};

export default SystemReports;
