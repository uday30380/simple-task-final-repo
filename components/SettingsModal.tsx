import React, { useState, useEffect } from 'react';
import { useTheme, ThemeType } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useSound } from '../hooks/useSound';
import {
    XIcon, MonitorIcon, VolumeIcon,
    GlobeIcon, ClockIcon, CheckIcon, CommandIcon,
    MoonIcon, ZapIcon, CoffeeIcon, DatabaseIcon,
    DownloadIcon, UploadIcon, ChevronDownIcon,
    TrashIcon, ChevronRightIcon, RepeatIcon
} from './Icons';
import { db } from '../utils/firebase';
import { collection, query, where, getDocs, writeBatch, doc, onSnapshot, updateDoc, deleteDoc } from 'firebase/firestore';

interface SettingsModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const themes: { id: ThemeType; name: string; color: string }[] = [
    { id: 'aurora', name: 'Aurora', color: 'bg-gradient-to-br from-orange-500 to-amber-500' },
    { id: 'midnight', name: 'Midnight', color: 'bg-gradient-to-br from-slate-800 to-black' },
    { id: 'sunset', name: 'Sunset', color: 'bg-gradient-to-br from-rose-500 to-amber-500' },
    { id: 'ocean', name: 'Ocean', color: 'bg-gradient-to-br from-cyan-600 to-teal-500' },
    { id: 'minimal', name: 'Minimal', color: 'bg-slate-800' },
];

const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
    const { theme, setTheme } = useTheme();
    const { enabled: soundEnabled, toggleSound, play } = useSound();
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState<'general' | 'appearance' | 'focus' | 'data' | 'shortcuts'>('appearance');

    // Settings State
    const [compactMode, setCompactMode] = useState(false);
    const [language, setLanguage] = useState('en');
    const [timerSettings, setTimerSettings] = useState({ focus: 25, short: 5, long: 15 });

    // Data State
    const [importing, setImporting] = useState(false);
    const [viewMode, setViewMode] = useState<'settings' | 'trash'>('settings');
    const [trashedTasks, setTrashedTasks] = useState<any[]>([]);

    // Load Settings
    useEffect(() => {
        const savedCompact = localStorage.getItem('compactMode') === 'true';
        setCompactMode(savedCompact);
        if (savedCompact) document.body.classList.add('compact');
        else document.body.classList.remove('compact');

        const savedTimer = localStorage.getItem('timerSettings');
        if (savedTimer) setTimerSettings(JSON.parse(savedTimer));
    }, []);

    // Fetch Trash when in Trash Mode
    useEffect(() => {
        if (viewMode === 'trash' && user) {
            // setLoadingTrash(true);
            const q = query(collection(db, 'tasks'), where('userId', '==', user.uid), where('isTrash', '==', true));
            const unsubscribe = onSnapshot(q, (snapshot) => {
                setTrashedTasks(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
                // setLoadingTrash(false);
            });
            return () => unsubscribe();
        }
    }, [viewMode, user]);

    const handleCompactToggle = (checked: boolean) => {
        setCompactMode(checked);
        localStorage.setItem('compactMode', String(checked));
        if (checked) document.body.classList.add('compact');
        else document.body.classList.remove('compact');
    };

    const handleTimerChange = (key: 'focus' | 'short' | 'long', value: number) => {
        const newSettings = { ...timerSettings, [key]: value };
        setTimerSettings(newSettings);
        localStorage.setItem('timerSettings', JSON.stringify(newSettings));
    };

    const handleExport = async () => {
        if (!user) return;
        try {
            const q = query(collection(db, 'tasks'), where('userId', '==', user.uid));
            const snapshot = await getDocs(q);
            const tasks = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

            const blob = new Blob([JSON.stringify(tasks, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `tasks_backup_${new Date().toISOString().split('T')[0]}.json`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } catch (e) {
            console.error("Export failed:", e);
            alert("Export failed. Please try again.");
        }
    };

    const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !user) return;

        setImporting(true);
        const reader = new FileReader();
        reader.onload = async (event) => {
            try {
                const data = JSON.parse(event.target?.result as string);
                if (Array.isArray(data)) {
                    const batch = writeBatch(db);
                    data.forEach(task => {
                        const newRef = doc(collection(db, 'tasks'));
                        batch.set(newRef, { ...task, userId: user.uid });
                    });
                    await batch.commit();
                    play('pop');
                    alert('Import successful!');
                    onClose();
                }
            } catch (error) {
                console.error("Import error:", error);
                alert('Import failed.');
            } finally {
                setImporting(false);
            }
        };
        reader.readAsText(file);
    };

    const handleReset = async () => {
        if (!user) return;
        const confirmMsg = "Are you sure you want to RESET YOUR ACCOUNT?\n\nThis will DELETE ALL TASKS and RESET XP/LEVELS.\n\nThis action cannot be undone.";
        if (window.confirm(confirmMsg)) {
            try {
                // Delete all tasks
                const q = query(collection(db, 'tasks'), where('userId', '==', user.uid));
                const snapshot = await getDocs(q);
                const batch = writeBatch(db);
                snapshot.forEach((doc) => {
                    batch.delete(doc.ref);
                });
                await batch.commit();

                // Reset User Stats
                await updateDoc(doc(db, 'users', user.uid), {
                    xp: 0,
                    level: 1,
                    streak: 0,
                    completedTasks: 0
                });

                play('delete');
                alert("Account has been reset.");
                window.location.reload();
            } catch (error) {
                console.error("Error resetting account:", error);
                alert("An error occurred while resetting.");
            }
        }
    };

    const restoreTask = async (id: string) => {
        try {
            await updateDoc(doc(db, 'tasks', id), { isTrash: false, deletedAt: null });
        } catch (e) { console.error(e) }
    };

    const deleteForever = async (id: string) => {
        if (confirm("Are you sure? This cannot be undone.")) {
            try {
                await deleteDoc(doc(db, 'tasks', id));
            } catch (e) { console.error(e) }
        }
    };

    const emptyTrash = async () => {
        if (confirm("Permanently delete ALL items in trash?")) {
            const batch = writeBatch(db);
            trashedTasks.forEach(t => {
                batch.delete(doc(db, 'tasks', t.id));
            });
            await batch.commit();
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            {/* Backdrop */}
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm animate-fade-in" onClick={onClose} />

            <div className="relative w-full max-w-4xl bg-[#F8F9FB] rounded-[2rem] overflow-hidden shadow-2xl animate-enter flex flex-col md:flex-row h-[650px] md:h-[600px]">

                {/* Sidebar */}
                <div className="w-full md:w-64 bg-white/50 p-6 flex flex-col gap-2 border-r border-slate-100">
                    <h2 className="text-xl font-black text-slate-800 mb-6 px-2">Settings</h2>

                    <nav className="space-y-1">
                        <button
                            onClick={() => setActiveTab('appearance')}
                            className={`w-full text-left px-4 py-3 rounded-xl text-sm font-bold transition-all flex items-center gap-3 ${activeTab === 'appearance' ? 'bg-white shadow-sm text-amber-500' : 'text-slate-500 hover:text-slate-800 hover:bg-white/50'}`}
                        >
                            <MonitorIcon size={18} /> Appearance
                        </button>
                        <button
                            onClick={() => setActiveTab('general')}
                            className={`w-full text-left px-4 py-3 rounded-xl text-sm font-bold transition-all flex items-center gap-3 ${activeTab === 'general' ? 'bg-white shadow-sm text-amber-500' : 'text-slate-500 hover:text-slate-800 hover:bg-white/50'}`}
                        >
                            <CommandIcon size={18} /> General
                        </button>
                        <button
                            onClick={() => setActiveTab('focus')}
                            className={`w-full text-left px-4 py-3 rounded-xl text-sm font-bold transition-all flex items-center gap-3 ${activeTab === 'focus' ? 'bg-white shadow-sm text-amber-500' : 'text-slate-500 hover:text-slate-800 hover:bg-white/50'}`}
                        >
                            <ClockIcon size={18} /> Focus Timer
                        </button>
                        <button
                            onClick={() => setActiveTab('shortcuts')}
                            className={`w-full text-left px-4 py-3 rounded-xl text-sm font-bold transition-all flex items-center gap-3 ${activeTab === 'shortcuts' ? 'bg-white shadow-sm text-amber-500' : 'text-slate-500 hover:text-slate-800 hover:bg-white/50'}`}
                        >
                            <ZapIcon size={18} /> Shortcuts
                        </button>
                        <button
                            onClick={() => setActiveTab('data')}
                            className={`w-full text-left px-4 py-3 rounded-xl text-sm font-bold transition-all flex items-center gap-3 ${activeTab === 'data' ? 'bg-white shadow-sm text-amber-500' : 'text-slate-500 hover:text-slate-800 hover:bg-white/50'}`}
                        >
                            <DatabaseIcon size={18} /> Data
                        </button>
                    </nav>
                </div>

                {/* Content Area */}
                <div className="flex-1 bg-[#F8F9FB] relative flex flex-col">
                    {/* Close Button */}
                    <button onClick={onClose} className="absolute top-6 right-6 text-slate-400 hover:text-slate-600 transition-colors z-10">
                        <XIcon size={24} />
                    </button>

                    <div className="flex-1 overflow-y-auto custom-scrollbar p-8 md:p-10">
                        {activeTab === 'appearance' && (
                            <div className="space-y-10 animate-fade-in max-w-2xl">
                                {/* Theme Section */}
                                <section>
                                    <h3 className="text-lg font-bold text-slate-800 mb-6">Backdrop Theme</h3>
                                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                                        {themes.map((t) => (
                                            <button
                                                key={t.id}
                                                onClick={() => setTheme(t.id)}
                                                className={`group flex flex-col items-center gap-3 p-2 rounded-2xl transition-all ${theme === t.id ? 'bg-white shadow-md ring-2 ring-amber-500' : 'hover:bg-white hover:shadow-sm'}`}
                                            >
                                                <div className={`w-full aspect-square rounded-xl ${t.color} relative overflow-hidden shadow-inner`}>
                                                    {theme === t.id && (
                                                        <div className="absolute inset-0 flex items-center justify-center bg-black/10">
                                                            <div className="bg-white rounded-full p-1.5 shadow-lg">
                                                                <CheckIcon size={14} className="text-amber-500 stroke-[3]" />
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                                <span className={`text-xs font-bold uppercase tracking-wider ${theme === t.id ? 'text-amber-500' : 'text-slate-400 group-hover:text-slate-600'}`}>
                                                    {t.name}
                                                </span>
                                            </button>
                                        ))}
                                    </div>
                                </section>

                                {/* Compact Density Section */}
                                <section className="bg-white p-6 rounded-3xl shadow-sm flex items-center justify-between">
                                    <div>
                                        <h4 className="text-base font-bold text-slate-800 mb-1">Compact Density</h4>
                                        <p className="text-sm text-slate-500">Reduce whitespace for higher information density</p>
                                    </div>
                                    <label className="relative inline-flex items-center cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={compactMode}
                                            onChange={(e) => handleCompactToggle(e.target.checked)}
                                            className="sr-only peer"
                                        />
                                        <div className="w-14 h-8 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[4px] after:left-[4px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-amber-500"></div>
                                    </label>
                                </section>
                            </div>
                        )}

                        {activeTab === 'general' && (
                            <div className="space-y-6 animate-fade-in max-w-xl">
                                <div className="bg-white p-6 rounded-3xl shadow-sm">
                                    <div className="flex items-center justify-between mb-4">
                                        <h4 className="text-base font-bold text-slate-800 flex items-center gap-2">
                                            <VolumeIcon size={20} className="text-amber-500" /> Sound Effects
                                        </h4>
                                        <label className="relative inline-flex items-center cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={soundEnabled}
                                                onChange={(e) => toggleSound(e.target.checked)}
                                                className="sr-only peer"
                                            />
                                            <div className="w-12 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-500"></div>
                                        </label>
                                    </div>
                                    <p className="text-sm text-slate-500">Play subtle sounds when completing tasks, focusing, or navigating.</p>
                                </div>

                                <div className="bg-white p-6 rounded-3xl shadow-sm">
                                    <h4 className="text-base font-bold text-slate-800 flex items-center gap-2 mb-4">
                                        <GlobeIcon size={20} className="text-blue-500" /> Language
                                    </h4>
                                    <div className="grid grid-cols-2 gap-3">
                                        <button
                                            onClick={() => setLanguage('en')}
                                            className={`px-4 py-3 rounded-xl text-xs font-bold border transition-all ${language === 'en' ? 'bg-amber-50 border-amber-200 text-amber-600' : 'bg-slate-50 border-transparent text-slate-500 hover:bg-slate-100'}`}
                                        >
                                            English
                                        </button>
                                        <button
                                            onClick={() => setLanguage('es')}
                                            className={`px-4 py-3 rounded-xl text-xs font-bold border transition-all ${language === 'es' ? 'bg-amber-50 border-amber-200 text-amber-600' : 'bg-slate-50 border-transparent text-slate-500 hover:bg-slate-100'}`}
                                        >
                                            Español (Beta)
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 'focus' && (
                            <div className="space-y-6 animate-fade-in max-w-xl">
                                <section className="bg-white p-6 rounded-3xl shadow-sm">
                                    <h3 className="text-lg font-bold text-slate-800 mb-2">Timer Defaults</h3>
                                    <p className="text-sm text-slate-500 mb-6">Customize your Pomodoro durations (in minutes).</p>

                                    <div className="space-y-4">
                                        {/* Inputs remain similar but styled cleaner */}
                                        <div className="flex items-center justify-between p-4 bg-slate-50/50 rounded-2xl">
                                            <label className="text-sm font-bold text-slate-700 flex items-center gap-3">
                                                <div className="p-2 bg-amber-100/50 text-amber-600 rounded-lg"><ZapIcon size={16} /></div>
                                                Focus Duration
                                            </label>
                                            <input
                                                type="number"
                                                value={timerSettings.focus}
                                                onChange={(e) => handleTimerChange('focus', parseInt(e.target.value))}
                                                className="w-16 bg-white border border-slate-200 rounded-xl px-3 py-2 text-center font-bold text-slate-800 focus:outline-none focus:border-amber-500 transition-all"
                                            />
                                        </div>
                                        <div className="flex items-center justify-between p-4 bg-slate-50/50 rounded-2xl">
                                            <label className="text-sm font-bold text-slate-700 flex items-center gap-3">
                                                <div className="p-2 bg-emerald-100/50 text-emerald-600 rounded-lg"><CoffeeIcon size={16} /></div>
                                                Short Break
                                            </label>
                                            <input
                                                type="number"
                                                value={timerSettings.short}
                                                onChange={(e) => handleTimerChange('short', parseInt(e.target.value))}
                                                className="w-16 bg-white border border-slate-200 rounded-xl px-3 py-2 text-center font-bold text-slate-800 focus:outline-none focus:border-emerald-500 transition-all"
                                            />
                                        </div>
                                        <div className="flex items-center justify-between p-4 bg-slate-50/50 rounded-2xl">
                                            <label className="text-sm font-bold text-slate-700 flex items-center gap-3">
                                                <div className="p-2 bg-blue-100/50 text-blue-600 rounded-lg"><MoonIcon size={16} /></div>
                                                Long Break
                                            </label>
                                            <input
                                                type="number"
                                                value={timerSettings.long}
                                                onChange={(e) => handleTimerChange('long', parseInt(e.target.value))}
                                                className="w-16 bg-white border border-slate-200 rounded-xl px-3 py-2 text-center font-bold text-slate-800 focus:outline-none focus:border-blue-500 transition-all"
                                            />
                                        </div>
                                    </div>
                                </section>
                            </div>
                        )}

                        {activeTab === 'shortcuts' && (
                            <div className="space-y-6 animate-fade-in max-w-xl">
                                <section className="bg-white p-6 rounded-3xl shadow-sm">
                                    <h3 className="text-lg font-bold text-slate-800 mb-6">Keyboard Shortcuts</h3>
                                    <div className="grid gap-4">
                                        {[
                                            { keys: ['⌘', 'K'], desc: 'Quick Search' },
                                            { keys: ['⌘', 'N'], desc: 'New Task' },
                                            { keys: ['Esc'], desc: 'Close Modals' },
                                            { keys: ['Enter'], desc: 'Submit / Add' },
                                        ].map((item, i) => (
                                            <div key={i} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                                                <span className="text-sm font-bold text-slate-600">{item.desc}</span>
                                                <div className="flex gap-1.5">
                                                    {item.keys.map((k, j) => (
                                                        <kbd key={j} className="px-2 py-1 bg-white border border-slate-200 rounded-lg text-xs font-black text-slate-500 shadow-sm min-w-[32px] text-center">
                                                            {k}
                                                        </kbd>
                                                    ))}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </section>
                            </div>
                        )}

                        {activeTab === 'data' && (
                            <div className="space-y-6 animate-fade-in max-w-xl">
                                <div className="bg-white p-6 rounded-3xl shadow-sm">
                                    <h4 className="text-lg font-bold text-slate-800 mb-6">Data Management</h4>

                                    <div className="grid grid-cols-1 gap-4">
                                        <button onClick={handleExport} className="flex items-center gap-4 p-4 rounded-2xl border border-slate-100 hover:border-emerald-200 hover:bg-emerald-50/30 transition-all group text-left">
                                            <div className="p-3 bg-emerald-100 text-emerald-600 rounded-xl group-hover:scale-110 transition-transform">
                                                <DownloadIcon size={20} />
                                            </div>
                                            <div>
                                                <div className="font-bold text-slate-800">Export Data</div>
                                                <div className="text-xs text-slate-500 mt-0.5">Download your tasks as a JSON file</div>
                                            </div>
                                        </button>

                                        <button className="flex items-center gap-4 p-4 rounded-2xl border border-slate-100 hover:border-blue-200 hover:bg-blue-50/30 transition-all group text-left relative">
                                            <input type="file" accept=".json" onChange={handleImport} disabled={importing} className="absolute inset-0 opacity-0 cursor-pointer" />
                                            <div className="p-3 bg-blue-100 text-blue-600 rounded-xl group-hover:scale-110 transition-transform">
                                                <UploadIcon size={20} />
                                            </div>
                                            <div>
                                                <div className="font-bold text-slate-800">Import Data</div>
                                                <div className="text-xs text-slate-500 mt-0.5">Restore tasks from a backup file</div>
                                            </div>
                                        </button>
                                    </div>
                                </div>

                                <div className="bg-white p-6 rounded-3xl shadow-sm">
                                    <h4 className="text-lg font-bold text-slate-800 mb-4">Danger Zone</h4>
                                    <div className="space-y-3">
                                        <button onClick={() => setViewMode('trash')} className="w-full flex items-center justify-between p-4 rounded-2xl bg-slate-50 hover:bg-rose-50 border border-transparent hover:border-rose-100 transition-all group">
                                            <span className="font-bold text-slate-700 group-hover:text-rose-600">Open Trash Bin</span>
                                            <ChevronRightIcon size={18} className="text-slate-400 group-hover:text-rose-500" />
                                        </button>

                                        <button onClick={handleReset} className="w-full p-4 rounded-2xl border-2 border-rose-100 text-rose-500 font-bold hover:bg-rose-500 hover:text-white transition-all">
                                            Reset Account
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Trash View Overlay or Integrated? sticking to integrated for now but maybe clean it up if requested, 
                            current logic just renders it instead of tabs if viewMode is trash. 
                            Let's keep the sidebar but replace content with Trash view if viewMode is trash.
                        */}
                    </div>

                    {/* Trash Mode Override Content */}
                    {viewMode === 'trash' && (
                        <div className="absolute inset-0 bg-[#F8F9FB] z-20 flex flex-col animate-slide-in-right">
                            <div className="p-6 border-b border-slate-200 flex items-center gap-4 bg-white/50 backdrop-blur-sm">
                                <button onClick={() => setViewMode('settings')} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                                    <ChevronDownIcon size={24} className="rotate-90 text-slate-500" />
                                </button>
                                <div>
                                    <h2 className="text-xl font-black text-slate-800 flex items-center gap-2">Trash Bin</h2>
                                    <p className="text-xs text-slate-500 font-bold">{trashedTasks.length} items • Auto-delete in 30 days</p>
                                </div>
                                {trashedTasks.length > 0 && (
                                    <button onClick={emptyTrash} className="ml-auto px-4 py-2 bg-rose-500 text-white text-xs font-bold rounded-lg hover:bg-rose-600 transition-colors">
                                        Empty Trash
                                    </button>
                                )}
                            </div>

                            <div className="flex-1 overflow-y-auto custom-scrollbar p-6">
                                {trashedTasks.length === 0 ? (
                                    <div className="h-full flex flex-col items-center justify-center text-slate-400 opacity-60">
                                        <TrashIcon size={48} className="mb-4" />
                                        <p className="font-bold">Trash is empty</p>
                                    </div>
                                ) : (
                                    <div className="space-y-3 max-w-2xl mx-auto">
                                        {trashedTasks.map(task => (
                                            <div key={task.id} className="flex items-center justify-between p-4 bg-white rounded-2xl shadow-sm border border-slate-100">
                                                <span className="font-bold text-slate-700 truncate flex-1 md:pr-4">{task.text}</span>
                                                <div className="flex items-center gap-2">
                                                    <button onClick={() => restoreTask(task.id)} className="p-2 text-emerald-500 hover:bg-emerald-50 rounded-xl" title="Restore">
                                                        <RepeatIcon size={18} className="rotate-180" />
                                                    </button>
                                                    <button onClick={() => deleteForever(task.id)} className="p-2 text-rose-500 hover:bg-rose-50 rounded-xl" title="Delete">
                                                        <XIcon size={18} />
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default SettingsModal;
