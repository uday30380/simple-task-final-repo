import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { X, Trophy, Zap, Info, CheckCircle, AlertCircle } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'info' | 'xp' | 'level-up' | 'achievement';

interface Toast {
    id: string;
    message: string;
    type: ToastType;
    duration?: number;
    subMessage?: string;
}

interface ToastContextType {
    showToast: (message: string, type?: ToastType, subMessage?: string, duration?: number) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const useToast = () => {
    const context = useContext(ToastContext);
    if (!context) {
        throw new Error('useToast must be used within a ToastProvider');
    }
    return context;
};

export const ToastProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [toasts, setToasts] = useState<Toast[]>([]);

    const removeToast = useCallback((id: string) => {
        setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, []);

    const showToast = useCallback((message: string, type: ToastType = 'info', subMessage?: string, duration = 3000) => {
        const id = Math.random().toString(36).substring(2, 9);
        const newToast: Toast = { id, message, type, subMessage, duration };

        setToasts((prev) => [...prev, newToast]);

        setTimeout(() => {
            removeToast(id);
        }, duration);
    }, [removeToast]);

    return (
        <ToastContext.Provider value={{ showToast }}>
            {children}
            <div className="fixed bottom-4 right-4 z-[9999] flex flex-col gap-2 pointer-events-none">
                {toasts.map((toast) => (
                    <div
                        key={toast.id}
                        className={`
                            pointer-events-auto transform transition-all duration-500 ease-in-out
                            flex items-center gap-3 px-4 py-3 rounded-xl shadow-2xl border
                            animate-slide-in-right min-w-[300px] max-w-sm backdrop-blur-md
                            ${toast.type === 'xp' ? 'bg-gradient-to-r from-orange-500/90 to-amber-500/90 border-orange-400/50 text-white' : ''}
                            ${toast.type === 'level-up' ? 'bg-gradient-to-r from-indigo-600/90 to-purple-600/90 border-indigo-400/50 text-white' : ''}
                            ${toast.type === 'achievement' ? 'bg-gradient-to-r from-yellow-500/90 to-amber-600/90 border-yellow-400/50 text-white' : ''}
                            ${toast.type === 'success' ? 'bg-white/90 border-emerald-200 text-slate-800' : ''}
                            ${toast.type === 'error' ? 'bg-white/90 border-red-200 text-slate-800' : ''}
                            ${toast.type === 'info' ? 'bg-white/90 border-slate-200 text-slate-800' : ''}
                        `}
                    >
                        {/* Icon */}
                        <div className={`
                            p-2 rounded-full shrink-0
                            ${['xp', 'level-up', 'achievement'].includes(toast.type) ? 'bg-white/20' : ''}
                            ${toast.type === 'success' ? 'bg-emerald-100 text-emerald-600' : ''}
                            ${toast.type === 'error' ? 'bg-red-100 text-red-600' : ''}
                            ${toast.type === 'info' ? 'bg-slate-100 text-slate-600' : ''}
                        `}>
                            {toast.type === 'xp' && <Zap size={20} className="fill-current" />}
                            {toast.type === 'level-up' && <Trophy size={20} className="fill-current" />}
                            {toast.type === 'achievement' && <Trophy size={20} className="fill-current" />}
                            {toast.type === 'success' && <CheckCircle size={20} />}
                            {toast.type === 'error' && <AlertCircle size={20} />}
                            {toast.type === 'info' && <Info size={20} />}
                        </div>

                        {/* Content */}
                        <div className="flex-1">
                            <h4 className={`font-bold text-sm ${['xp', 'level-up', 'achievement'].includes(toast.type) ? 'text-white' : 'text-slate-800'}`}>
                                {toast.message}
                            </h4>
                            {toast.subMessage && (
                                <p className={`text-xs mt-0.5 font-medium ${['xp', 'level-up', 'achievement'].includes(toast.type) ? 'text-white/80' : 'text-slate-500'}`}>
                                    {toast.subMessage}
                                </p>
                            )}
                        </div>

                        {/* Close */}
                        <button
                            onClick={() => removeToast(toast.id)}
                            className={`p-1 rounded-full bg-white/10 hover:bg-white/20 transition-colors ${['xp', 'level-up', 'achievement'].includes(toast.type) ? 'text-white' : 'text-slate-400 hover:text-slate-600'}`}
                        >
                            <X size={14} />
                        </button>
                    </div>
                ))}
            </div>
        </ToastContext.Provider>
    );
};
