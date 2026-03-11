import React, { useState } from 'react';
import { useTheme, ThemeType } from '../context/ThemeContext';
import { CheckIcon, XIcon } from './Icons';

const themes: { id: ThemeType; name: string; color: string }[] = [
    { id: 'aurora', name: 'Aurora', color: 'bg-gradient-to-br from-indigo-500 to-purple-500' },
    { id: 'midnight', name: 'Midnight', color: 'bg-gradient-to-br from-slate-800 to-black' },
    { id: 'sunset', name: 'Sunset', color: 'bg-gradient-to-br from-orange-600 to-amber-500' },
    { id: 'ocean', name: 'Ocean', color: 'bg-gradient-to-br from-cyan-600 to-teal-500' },
    { id: 'minimal', name: 'Minimal', color: 'bg-slate-800' },
];

interface ThemePickerProps {
    onClose: () => void;
}

const ThemePicker: React.FC<ThemePickerProps> = ({ onClose }) => {
    const { theme, setTheme } = useTheme();

    return (
        <div className="absolute top-16 right-4 sm:right-10 z-50 w-64 bg-slate-900/90 backdrop-blur-xl border border-slate-700/50 rounded-2xl shadow-2xl p-4 animate-enter origin-top-right">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">Select Backdrop</h3>
                <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors">
                    <XIcon size={16} />
                </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
                {themes.map((t) => (
                    <button
                        key={t.id}
                        onClick={() => setTheme(t.id)}
                        className={`relative group flex flex-col items-center gap-2 p-2 rounded-xl border transition-all duration-300 ${theme === t.id
                            ? 'bg-slate-800 border-indigo-500/50 shadow-[0_0_15px_-3px_rgba(99,102,241,0.3)]'
                            : 'bg-slate-950/50 border-slate-800/50 hover:bg-slate-800 hover:border-slate-700'
                            }`}
                    >
                        <div className={`w-full h-12 rounded-lg ${t.color} shadow-inner opacity-80 group-hover:opacity-100 transition-opacity relative overflow-hidden`}>
                            {theme === t.id && (
                                <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                                    <CheckIcon size={16} className="text-white drop-shadow-md" />
                                </div>
                            )}
                        </div>
                        <span className={`text-[10px] font-bold uppercase tracking-wide ${theme === t.id ? 'text-indigo-300' : 'text-slate-400 group-hover:text-slate-200'}`}>
                            {t.name}
                        </span>
                    </button>
                ))}
            </div>
        </div>
    );
};

export default ThemePicker;
