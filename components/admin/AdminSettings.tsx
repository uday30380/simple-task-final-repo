import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { UserIcon, CheckIcon } from '../Icons';

const AdminSettings: React.FC = () => {
    const { user } = useAuth();
    const [themeColor, setThemeColor] = useState('indigo');

    const themes = [
        { id: 'indigo', color: 'bg-indigo-500' },
        { id: 'rose', color: 'bg-rose-500' },
        { id: 'emerald', color: 'bg-emerald-500' },
        { id: 'amber', color: 'bg-amber-500' },
        { id: 'cyan', color: 'bg-cyan-500' },
        { id: 'purple', color: 'bg-purple-600' },
    ];

    return (
        <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
            <div className="bg-slate-900/50 border border-slate-800 rounded-3xl p-8 backdrop-blur-xl">
                <div className="flex items-center gap-4 mb-8">
                    <div className="w-20 h-20 rounded-full bg-slate-800 flex items-center justify-center text-3xl font-bold text-slate-500 overflow-hidden border-4 border-slate-800 shadow-xl">
                        {user?.photoURL ?
                            <img src={user.photoURL} className="w-full h-full object-cover" alt="Profile" /> :
                            user?.displayName?.charAt(0) || <UserIcon size={32} />
                        }
                    </div>
                    <div>
                        <h2 className="text-2xl font-black text-white">{user?.displayName || 'Admin'}</h2>
                        <p className="text-slate-500 font-medium">{user?.email}</p>
                        <span className="inline-block mt-2 px-3 py-1 bg-indigo-500/10 text-indigo-400 text-xs font-bold rounded-full border border-indigo-500/20">
                            Super Admin
                        </span>
                    </div>
                </div>

                <div className="space-y-6 border-t border-slate-800 pt-6">
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">Dashboard Accent Color</label>
                        <div className="flex gap-4">
                            {themes.map(t => (
                                <button
                                    key={t.id}
                                    onClick={() => setThemeColor(t.id)}
                                    className={`w-10 h-10 rounded-full ${t.color} flex items-center justify-center transition-all ${themeColor === t.id ? 'ring-4 ring-white/20 scale-110' : 'hover:scale-105 opacity-80 hover:opacity-100'}`}
                                >
                                    {themeColor === t.id && <CheckIcon size={16} className="text-white drop-shadow-md" />}
                                </button>
                            ))}
                        </div>
                        <p className="mt-2 text-xs text-slate-600">This setting is saved visually for your session.</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminSettings;
