import React, { useState, useMemo, useCallback } from 'react';
import { ArrowLeft, Star, Plus, Trash2, Sparkles, Check, Search } from 'lucide-react';
import TaskSelectionItem from './TaskSelectionItem';

interface Task {
    id: string;
    label: string;
    icon: any;
    color: string;
    bg: string;
    category?: string;
}

interface CustomTask {
    id: string;
    label: string;
    icon: string;
    color: string;
    bg: string;
}

interface Props {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (selectedTaskIds: string[], customTasks: CustomTask[]) => void;
    recommendedTasks: Task[];
    initialSelected?: string[];
    initialCustomTasks?: CustomTask[];
}

const TaskSelectionModal: React.FC<Props> = React.memo(({ isOpen, onClose, onSubmit, recommendedTasks, initialSelected = [], initialCustomTasks = [] }) => {
    const [selectedTasks, setSelectedTasks] = useState<Set<string>>(new Set(initialSelected));
    const [customTasks, setCustomTasks] = useState<CustomTask[]>(initialCustomTasks);
    const [customTaskInput, setCustomTaskInput] = useState('');
    const [searchTerm, setSearchTerm] = useState('');

    const categoryOrder = useMemo(() => ['Health', 'Study', 'Wellbeing', 'Routine'], []);

    // Filter tasks based on search
    const filteredRecommendedTasks = useMemo(() => {
        if (!searchTerm) return recommendedTasks;
        return recommendedTasks.filter(t => t.label.toLowerCase().includes(searchTerm.toLowerCase()));
    }, [recommendedTasks, searchTerm]);

    // Memoize grouped tasks to avoid recalculation on every render
    const groupedTasks = useMemo(() => {
        return filteredRecommendedTasks.reduce((acc, task) => {
            const category = task.category || 'Other';
            if (!acc[category]) acc[category] = [];
            acc[category].push(task);
            return acc;
        }, {} as Record<string, Task[]>);
    }, [filteredRecommendedTasks]);

    // Helper for category styles
    const getCategoryStyles = useCallback((category: string) => {
        switch (category) {
            case 'Health': return { border: 'border-blue-400', bg: 'bg-blue-50', text: 'text-blue-500', iconBg: 'bg-blue-100' };
            case 'Study': return { border: 'border-indigo-400', bg: 'bg-indigo-50', text: 'text-indigo-500', iconBg: 'bg-indigo-100' };
            case 'Wellbeing': return { border: 'border-emerald-400', bg: 'bg-emerald-50', text: 'text-emerald-500', iconBg: 'bg-emerald-100' };
            case 'Routine': return { border: 'border-orange-400', bg: 'bg-orange-50', text: 'text-orange-500', iconBg: 'bg-orange-100' };
            default: return { border: 'border-slate-300', bg: 'bg-slate-50', text: 'text-slate-500', iconBg: 'bg-slate-200' };
        }
    }, []);

    const toggleTask = useCallback((taskId: string) => {
        setSelectedTasks(prev => {
            const newSelected = new Set(prev);
            if (newSelected.has(taskId)) {
                newSelected.delete(taskId);
            } else {
                newSelected.add(taskId);
            }
            return newSelected;
        });
    }, []);

    const addCustomTask = useCallback(() => {
        if (!customTaskInput.trim()) return;
        const customTask: CustomTask = {
            id: `custom_${Date.now()}`,
            label: customTaskInput.trim(),
            icon: 'Star',
            color: 'text-pink-500',
            bg: 'bg-pink-50'
        };
        setCustomTasks(prev => [...prev, customTask]);
        setSelectedTasks(prev => new Set([...prev, customTask.id]));
        setCustomTaskInput('');
    }, [customTaskInput]);

    const removeCustomTask = useCallback((taskId: string) => {
        setCustomTasks(prev => prev.filter(t => t.id !== taskId));
        setSelectedTasks(prev => {
            const newSelected = new Set(prev);
            newSelected.delete(taskId);
            return newSelected;
        });
    }, []);

    const handleSubmit = () => {
        if (selectedTasks.size === 0) {
            alert('Please select at least one task!');
            return;
        }
        onSubmit(Array.from(selectedTasks), customTasks);
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] bg-[#F8F9FB] flex flex-col animate-[slideUp_0.3s_ease-out] overflow-hidden">
            <style>{`
                @keyframes slideUp {
                    from { transform: translateY(100%); opacity: 0; }
                    to { transform: translateY(0); opacity: 1; }
                }
            `}</style>

            {/* Header Section */}
            <div className="bg-white border-b border-slate-200 px-4 py-4 md:px-8 flex items-center justify-between shrink-0 shadow-sm z-20">
                <div className="flex items-center gap-4">
                    <button
                        onClick={onClose}
                        className="p-2 -ml-2 hover:bg-slate-100 rounded-full transition-colors text-slate-600"
                    >
                        <ArrowLeft size={24} />
                    </button>
                    <div>
                        <h2 className="text-xl md:text-2xl font-black text-slate-800 tracking-tight">
                            Design Your Day
                        </h2>
                        <p className="text-sm text-slate-500 font-medium hidden md:block">
                            Select habits to track
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-slate-100 rounded-full">
                        <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">{selectedTasks.size} Selected</span>
                    </div>
                    <button
                        onClick={handleSubmit}
                        disabled={selectedTasks.size === 0}
                        className="px-6 py-2.5 bg-theme-primary text-white rounded-xl font-bold hover:bg-theme-secondary transition-all shadow-lg shadow-theme-primary/20 hover:shadow-theme-primary/40 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                        <span className="hidden md:inline">Save Changes</span>
                        <span className="md:hidden">Save</span>
                        <Check size={18} strokeWidth={3} />
                    </button>
                </div>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto custom-scrollbar p-4 md:p-8 pb-32">
                <div className="max-w-5xl mx-auto space-y-8">

                    {/* Hero / Intro limited height */}
                    <div className="relative bg-gradient-to-r from-orange-500 to-amber-500 rounded-3xl p-6 md:p-10 overflow-hidden shadow-lg text-white">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
                        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
                            <div>
                                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md border border-white/20 text-white text-[10px] font-bold uppercase tracking-widest mb-3">
                                    <Star size={12} fill="currentColor" /> Personalize
                                </div>
                                <h3 className="text-2xl md:text-3xl font-black mb-2">Build Your Perfect Routine</h3>
                                <p className="text-orange-50/90 max-w-lg">Choose from suggested habits or create your own to stay consistent and achieve your goals.</p>
                            </div>

                            {/* Search Bar */}
                            <div className="w-full md:w-auto min-w-[300px] relative">
                                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-white/60">
                                    <Search size={18} />
                                </div>
                                <input
                                    type="text"
                                    placeholder="Search habits..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full pl-11 pr-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder:text-white/50 focus:bg-white/20 focus:outline-none focus:ring-2 focus:ring-white/30 transition-all font-medium"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Custom Tasks Section */}
                    <div>
                        <div className="flex items-center gap-3 mb-4">
                            <div className="p-2 bg-purple-100 rounded-lg text-purple-600">
                                <Sparkles size={20} />
                            </div>
                            <h3 className="text-lg font-black text-slate-800">Custom Ambitions</h3>
                        </div>

                        <div className="bg-white p-2 rounded-2xl flex gap-2 shadow-sm border border-slate-100 mb-4">
                            <input
                                type="text"
                                value={customTaskInput}
                                onChange={(e) => setCustomTaskInput(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && addCustomTask()}
                                placeholder="Add a custom habit (e.g. 'Read 10 mins')"
                                className="flex-1 px-4 py-3 rounded-xl bg-transparent focus:outline-none font-bold text-slate-700 placeholder:text-slate-400"
                                maxLength={40}
                            />
                            <button
                                onClick={addCustomTask}
                                disabled={!customTaskInput.trim()}
                                className="px-6 bg-slate-900 text-white rounded-xl font-bold hover:bg-black transition-all disabled:opacity-50"
                            >
                                <Plus size={20} />
                            </button>
                        </div>

                        {customTasks.length > 0 && (
                            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3">
                                {customTasks.map(task => (
                                    <div key={task.id} className="relative group/custom">
                                        <TaskSelectionItem
                                            task={{ ...task, icon: Star }}
                                            isSelected={selectedTasks.has(task.id)}
                                            toggleTask={toggleTask}
                                            categoryStyle={{
                                                border: 'border-purple-400',
                                                bg: 'bg-purple-50',
                                                text: 'text-purple-500',
                                                iconBg: 'bg-purple-100'
                                            }}
                                            isCustom={true}
                                        />
                                        <button
                                            onClick={(e) => { e.stopPropagation(); removeCustomTask(task.id); }}
                                            className="absolute -top-2 -right-2 p-1.5 bg-white text-rose-500 border border-slate-100 shadow-sm rounded-full transition-all z-20 opacity-0 group-hover/custom:opacity-100 hover:scale-110 hover:bg-rose-50"
                                        >
                                            <Trash2 size={12} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Recommended Tasks Grid */}
                    <div className="space-y-10">
                        {categoryOrder.map(category => {
                            const tasks = groupedTasks[category] || [];
                            if (tasks.length === 0) return null;
                            const catStyle = getCategoryStyles(category);

                            return (
                                <div key={category}>
                                    <div className="flex items-center gap-3 mb-4">
                                        <span className={`px-3 py-1 rounded-md text-xs font-black uppercase tracking-wider ${catStyle.bg} ${catStyle.text} border ${catStyle.border}`}>
                                            {category}
                                        </span>
                                        <div className="h-px flex-1 bg-slate-100"></div>
                                    </div>

                                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3 md:gap-4">
                                        {tasks.map(task => (
                                            <TaskSelectionItem
                                                key={task.id}
                                                task={task}
                                                isSelected={selectedTasks.has(task.id)}
                                                toggleTask={toggleTask}
                                                categoryStyle={catStyle}
                                            />
                                        ))}
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                </div>
            </div>
        </div>
    );
});

export default TaskSelectionModal;
