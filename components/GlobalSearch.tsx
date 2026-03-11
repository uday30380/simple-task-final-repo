import React, { useState, useEffect, useRef, useMemo } from 'react';
import { SearchIcon, TargetIcon, CalendarIcon, ArrowRightIcon, LayoutIcon } from './Icons';
import { useAuth } from '../context/AuthContext';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../utils/firebase';
import { Task } from '../types';
import { View } from '../types';

interface GlobalSearchProps {
    isOpen: boolean;
    onClose: () => void;
    onNavigate: (view: View) => void;
}

const GlobalSearch: React.FC<GlobalSearchProps> = ({ isOpen, onClose, onNavigate }) => {
    const { user } = useAuth();
    const [searchQuery, setSearchQuery] = useState('');
    const [tasks, setTasks] = useState<Task[]>([]); // Cache all tasks here
    const [loading, setLoading] = useState(false);
    const [selectedIndex, setSelectedIndex] = useState(0); // For keyboard nav
    const inputRef = useRef<HTMLInputElement>(null);

    // Initial Fetch when opened
    useEffect(() => {
        if (isOpen && user) {
            setSearchQuery('');
            setSelectedIndex(0);
            setTimeout(() => inputRef.current?.focus(), 50);

            // Fetch all tasks once (or check if we already have them context - assume fetch for now)
            const fetchAllTasks = async () => {
                setLoading(true);
                try {
                    const q = query(collection(db, 'tasks'), where('userId', '==', user.uid));
                    const snapshot = await getDocs(q);
                    const fetchedTasks = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Task));
                    setTasks(fetchedTasks);
                } catch (err) {
                    console.error("Failed to load tasks for search", err);
                } finally {
                    setLoading(false);
                }
            };
            fetchAllTasks();
        }
    }, [isOpen, user]);

    // Client-side Filter
    const results = useMemo(() => {
        if (!searchQuery.trim()) return [];
        const lowerQuery = searchQuery.toLowerCase();
        return tasks.filter(task =>
            task.text.toLowerCase().includes(lowerQuery) ||
            task.categoryId?.toLowerCase().includes(lowerQuery) ||
            task.subtasks?.some(s => s.text.toLowerCase().includes(lowerQuery))
        ).slice(0, 7); // Limit items
    }, [searchQuery, tasks]);

    // Keyboard Navigation
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (!isOpen) return;

            if (e.key === 'Escape') {
                e.preventDefault();
                onClose();
            } else if (e.key === 'ArrowDown') {
                e.preventDefault();
                setSelectedIndex(prev => (prev + 1) % (results.length + (searchQuery ? 0 : 3))); // +3 for quick actions
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setSelectedIndex(prev => (prev - 1 + (results.length + (searchQuery ? 0 : 3))) % (results.length + (searchQuery ? 0 : 3)));
            } else if (e.key === 'Enter') {
                e.preventDefault();
                if (searchQuery) {
                    if (results[selectedIndex]) {
                        // In a real app, this would navigate to the task details
                        console.log("Navigating to task:", results[selectedIndex]);
                        onClose();
                    }
                } else {
                    // Quick Action Trigger
                    const actions = ['focus', 'calendar', 'kanban'];
                    if (actions[selectedIndex]) {
                        onNavigate(actions[selectedIndex] as View);
                        onClose();
                    }
                }
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, results, selectedIndex, searchQuery, onClose, onNavigate]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-start justify-center pt-24 px-4">
            {/* Glass Backdrop */}
            <div
                className="absolute inset-0 bg-slate-900/60 backdrop-blur-md transition-opacity duration-300 animate-in fade-in"
                onClick={onClose}
            ></div>

            {/* Modal */}
            <div className="relative w-full max-w-2xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border border-white/20 dark:border-slate-700/50 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in slide-in-from-top-4 duration-300 ring-1 ring-black/5">

                {/* Search Header */}
                <div className="flex items-center px-4 py-4 border-b border-slate-200/50 dark:border-slate-800/50">
                    <SearchIcon size={20} className="text-slate-400 mr-3" />
                    <input
                        ref={inputRef}
                        type="text"
                        value={searchQuery}
                        onChange={(e) => { setSearchQuery(e.target.value); setSelectedIndex(0); }}
                        placeholder="Type to search or jump to..."
                        className="flex-1 bg-transparent text-xl font-medium text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none"
                        autoComplete="off"
                    />
                    <div className="flex items-center gap-2">
                        <kbd className="hidden sm:inline-flex items-center justify-center h-6 px-2 text-[10px] font-bold text-slate-500 bg-slate-100 dark:bg-slate-800 rounded border border-slate-200 dark:border-slate-700 shadow-sm font-mono">ESC</kbd>
                    </div>
                </div>

                {/* Content */}
                <div className="max-h-[60vh] overflow-y-auto custom-scrollbar p-2">

                    {loading && (
                        <div className="p-8 flex flex-col items-center text-slate-400 gap-2">
                            <div className="w-6 h-6 border-2 border-theme-primary border-t-transparent rounded-full animate-spin"></div>
                            <span className="text-xs font-semibold uppercase tracking-wider">Syncing...</span>
                        </div>
                    )}

                    {!loading && searchQuery === '' && (
                        <div className="space-y-1">
                            <div className="px-3 py-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Jump To</div>
                            <NavItem
                                icon={<TargetIcon size={18} />}
                                label="Focus Mode"
                                active={selectedIndex === 0}
                                onClick={() => { onNavigate('focus'); onClose(); }}
                                shortcut="F"
                            />
                            <NavItem
                                icon={<CalendarIcon size={18} />}
                                label="Calendar"
                                active={selectedIndex === 1}
                                onClick={() => { onNavigate('calendar'); onClose(); }}
                                shortcut="C"
                            />
                            <NavItem
                                icon={<LayoutIcon size={18} />}
                                label="Board View"
                                active={selectedIndex === 2}
                                onClick={() => { onNavigate('kanban'); onClose(); }}
                                shortcut="B"
                            />
                        </div>
                    )}

                    {!loading && searchQuery !== '' && results.length === 0 && (
                        <div className="p-12 text-center">
                            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 mb-3">
                                <SearchIcon size={24} className="text-slate-400" />
                            </div>
                            <p className="text-slate-500 font-medium">No results for "{searchQuery}"</p>
                            <p className="text-sm text-slate-400 mt-1">Try searching for tasks, tags, or projects.</p>
                        </div>
                    )}

                    {!loading && searchQuery !== '' && results.length > 0 && (
                        <div className="space-y-1">
                            <div className="px-3 py-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Tasks</div>
                            {results.map((task, index) => (
                                <div
                                    key={task.id}
                                    onClick={() => { onClose(); }}
                                    className={`flex items-center gap-3 px-3 py-3 rounded-lg cursor-pointer transition-all duration-200 group ${index === selectedIndex ? 'bg-theme-primary/10' : 'hover:bg-slate-100 dark:hover:bg-slate-800'}`}
                                >
                                    <div className={`w-2 h-2 rounded-full flex-shrink-0 transition-transform ${task.completed ? 'bg-emerald-500' : 'bg-slate-400'} ${index === selectedIndex ? 'scale-125' : ''}`}></div>
                                    <div className="flex-1 min-w-0">
                                        <div className={`text-sm font-medium truncate mb-0.5 ${index === selectedIndex ? 'text-theme-primary' : 'text-slate-700 dark:text-slate-200'}`}>
                                            {highlightMatch(task.text, searchQuery)}
                                        </div>
                                        <div className="flex items-center gap-2 text-xs">
                                            <span className={`uppercase font-bold text-[10px] tracking-wider ${task.priority === 'high' ? 'text-rose-500' : task.priority === 'medium' ? 'text-amber-500' : 'text-blue-500'}`}>{task.priority}</span>
                                            <span className="text-slate-300">•</span>
                                            <span className="text-slate-500">{task.categoryId || 'No List'}</span>
                                        </div>
                                    </div>
                                    <ArrowRightIcon size={16} className={`transition-all duration-300 ${index === selectedIndex ? 'opacity-100 translate-x-0 text-theme-primary' : 'opacity-0 -translate-x-2 text-slate-400'}`} />
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="px-4 py-3 bg-slate-50 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500 font-medium">
                    <div className="flex gap-4">
                        <span className="flex items-center gap-1"><kbd className="font-sans px-1 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded">↵</kbd> to select</span>
                        <span className="flex items-center gap-1"><kbd className="font-sans px-1 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded">↑↓</kbd> to navigate</span>
                    </div>
                </div>

            </div>
        </div>
    );
};

// Helper for highlighting text
const highlightMatch = (text: string, query: string) => {
    if (!query) return text;
    const parts = text.split(new RegExp(`(${query})`, 'gi'));
    return (
        <span>
            {parts.map((part, i) =>
                part.toLowerCase() === query.toLowerCase()
                    ? <span key={i} className="text-theme-primary font-bold decoration-2 underline decoration-theme-primary/30 underline-offset-2">{part}</span>
                    : part
            )}
        </span>
    );
};

const NavItem = ({ icon, label, active, onClick, shortcut }: { icon: React.ReactNode, label: string, active: boolean, onClick: () => void, shortcut?: string }) => (
    <div
        onClick={onClick}
        className={`flex items-center justify-between px-3 py-3 rounded-lg cursor-pointer transition-all duration-200 group ${active ? 'bg-theme-primary text-white shadow-md shadow-theme-primary/20' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
    >
        <div className="flex items-center gap-3">
            <div className={`transition-colors ${active ? 'text-white' : 'text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300'}`}>{icon}</div>
            <span className={`font-medium ${active ? 'text-white' : 'group-hover:text-slate-900 dark:group-hover:text-white'}`}>{label}</span>
        </div>
        {shortcut && (
            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border opacity-60 ${active ? 'border-white/30 text-white' : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800'}`}>
                {shortcut}
            </span>
        )}
    </div>
)

export default GlobalSearch;
