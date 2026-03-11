import React, { useState, useEffect } from 'react';
import { ShieldIcon, CheckIcon, UploadIcon } from '../Icons';
import { db } from '../../utils/firebase';
import { collection, query, orderBy, limit, onSnapshot } from 'firebase/firestore';

interface LogEntry {
    id: string;
    email: string;
    userId: string;
    displayName?: string;
    method: string;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    timestamp: any;
    userAgent: string;
}

const SecurityLogs: React.FC = () => {
    const [logs, setLogs] = useState<LogEntry[]>([]);
    const [loading, setLoading] = useState(true);
    const [filterMethod, setFilterMethod] = useState('all');

    useEffect(() => {
        const q = query(
            collection(db, 'login_logs'),
            orderBy('timestamp', 'desc'),
            limit(100)
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const fetchedLogs: LogEntry[] = [];
            snapshot.forEach((doc) => {
                fetchedLogs.push({ id: doc.id, ...doc.data() } as LogEntry);
            });
            setLogs(fetchedLogs);
            setLoading(false);
        }, (error) => {
            console.error("Error fetching logs:", error);
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const filteredLogs = logs.filter(log =>
        filterMethod === 'all' || log.method === filterMethod
    );

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const formatTime = (timestamp: any) => {
        if (!timestamp) return 'Just now';
        const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
        return date.toLocaleString();
    };

    const downloadCSV = () => {
        const headers = ["Timestamp", "Email", "Method", "UserAgent", "UID"];
        const rows = filteredLogs.map(l => [
            formatTime(l.timestamp),
            l.email,
            l.method,
            `"${l.userAgent}"`,
            l.userId
        ]);
        const csvContent = "data:text/csv;charset=utf-8,"
            + headers.join(",") + "\n"
            + rows.map(e => e.join(",")).join("\n");
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", "security_logs.csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="space-y-6 animate-fade-in max-w-4xl mx-auto">
            {/* System Health */}
            <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-xl shadow-slate-200/50">
                <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-emerald-50 rounded-lg text-emerald-500">
                        <ShieldIcon size={24} />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-slate-800">System Security Status</h2>
                        <p className="text-xs text-slate-500">Real-time threat monitoring</p>
                    </div>
                    <div className="ml-auto px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full text-xs font-bold border border-emerald-100 flex items-center gap-2">
                        <CheckIcon size={12} />
                        All Systems Operational
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 flex justify-between items-center">
                        <span className="text-sm font-medium text-slate-500">Database Connection</span>
                        <span className="text-xs font-bold text-emerald-500">Connected</span>
                    </div>
                    <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 flex justify-between items-center">
                        <span className="text-sm font-medium text-slate-500">Logging Service</span>
                        <span className="text-xs font-bold text-emerald-500">Active</span>
                    </div>
                </div>
            </div>

            {/* Logs Controls */}
            <div className="flex justify-between items-center">
                <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl p-1 shadow-sm">
                    <button
                        onClick={() => setFilterMethod('all')}
                        className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${filterMethod === 'all' ? 'bg-slate-800 text-white shadow' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'}`}
                    >
                        All Events
                    </button>
                    <button
                        onClick={() => setFilterMethod('google')}
                        className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${filterMethod === 'google' ? 'bg-slate-800 text-white shadow' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'}`}
                    >
                        Google Logins
                    </button>
                    <button
                        onClick={() => setFilterMethod('email')}
                        className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${filterMethod === 'email' ? 'bg-slate-800 text-white shadow' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'}`}
                    >
                        Email Logins
                    </button>
                </div>

                <button
                    onClick={downloadCSV}
                    className="flex items-center gap-2 px-3 py-2 bg-white hover:bg-slate-50 text-slate-600 rounded-xl text-xs font-bold border border-slate-200 transition-colors shadow-sm"
                >
                    <UploadIcon size={14} className="rotate-180" />
                    Export CSV
                </button>
            </div>

            {/* Logs List */}
            <div className="bg-white border border-slate-100 rounded-3xl overflow-hidden shadow-xl shadow-slate-200/50">
                <div className="divide-y divide-slate-100 max-h-[500px] overflow-y-auto custom-scrollbar">
                    {loading ? (
                        <div className="p-8 text-center text-slate-500">Loading logs...</div>
                    ) : filteredLogs.length === 0 ? (
                        <div className="p-8 text-center text-slate-500">No logs found matching criteria.</div>
                    ) : (
                        filteredLogs.map(log => (
                            <div key={log.id} className="p-4 flex flex-col md:flex-row md:items-center justify-between hover:bg-slate-50 transition-colors gap-2">
                                <div className="flex items-start gap-4">
                                    <div className={`mt-1 w-2 h-2 rounded-full ${log.method === 'google' ? 'bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]' : 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]'}`}></div>
                                    <div>
                                        <p className="text-sm font-bold text-slate-800">
                                            {log.email} <span className="text-slate-400 font-normal">logged in via {log.method}</span>
                                        </p>
                                        <div className="flex flex-wrap gap-2 text-[10px] text-slate-400 font-mono mt-1">
                                            <span className="truncate max-w-[200px]" title={log.userAgent}>{log.userAgent || 'Unknown Device'}</span>
                                        </div>
                                    </div>
                                </div>
                                <span className="text-xs text-slate-500 font-mono whitespace-nowrap ml-6 md:ml-0">
                                    {formatTime(log.timestamp)}
                                </span>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};

export default SecurityLogs;
