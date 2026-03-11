import React, { useState, useEffect, DragEvent } from 'react';
import { db } from '../utils/firebase';
import { collection, query, where, onSnapshot, doc, updateDoc } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import { Task } from '../types';
import { CalendarIcon, PlusIcon } from './Icons';

type ColumnType = 'todo' | 'in_progress' | 'done';

const KanbanBoard: React.FC = () => {
    const { user } = useAuth();
    const [tasks, setTasks] = useState<Task[]>([]);
    const [draggingTaskId, setDraggingTaskId] = useState<string | null>(null);

    // Fetch tasks
    useEffect(() => {
        if (!user) return;
        const q = query(
            collection(db, 'tasks'),
            where('userId', '==', user.uid)
        );
        const unsubscribe = onSnapshot(q, (snapshot) => {
            const fetchedTasks = snapshot.docs.map(doc => {
                const data = doc.data();
                return {
                    id: doc.id,
                    ...data,
                    // Normalize status if missing
                    status: data.status || (data.completed ? 'done' : 'todo')
                } as Task;
            });
            setTasks(fetchedTasks);
        });
        return () => unsubscribe();
    }, [user]);

    const handleDragStart = (e: DragEvent, taskId: string) => {
        setDraggingTaskId(taskId);
        e.dataTransfer.effectAllowed = 'move';
        // Transparent drag image or default
    };

    const handleDragOver = (e: DragEvent) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
    };

    const handleDrop = async (e: DragEvent, targetColumn: ColumnType) => {
        e.preventDefault();
        if (!draggingTaskId) return;

        const taskToUpdate = tasks.find(t => t.id === draggingTaskId);
        if (taskToUpdate && taskToUpdate.status !== targetColumn) {
            // Optimistic update
            const updatedTasks = tasks.map(t =>
                t.id === draggingTaskId ? { ...t, status: targetColumn, completed: targetColumn === 'done' } : t
            );
            setTasks(updatedTasks);

            try {
                await updateDoc(doc(db, 'tasks', draggingTaskId), {
                    status: targetColumn,
                    completed: targetColumn === 'done'
                });
            } catch (error) {
                console.error("Error updating task status:", error);
                // Revert fetch will handle it implicitly via snapshot
            }
        }
        setDraggingTaskId(null);
    };

    const getColumnExhaustive = (col: ColumnType) => {
        return tasks.filter(t => t.status === col);
    };

    const priorityColor = (p: string) => {
        switch (p) {
            case 'critical': return 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.4)]';
            case 'high': return 'bg-orange-500';
            case 'medium': return 'bg-amber-400';
            case 'low': return 'bg-emerald-400';
            default: return 'bg-slate-400';
        }
    };

    return (
        <div className="animate-fade-in w-full h-full p-4 sm:p-8 overflow-x-auto relative">
            {/* Background Decoration */}
            <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-theme-primary/5 rounded-full blur-[120px] pointer-events-none -z-10 animate-pulse-slow"></div>

            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-4xl font-black text-slate-800 tracking-tight mb-2">
                        Project <span className="text-transparent bg-clip-text bg-gradient-to-r from-theme-primary to-theme-accent">Canvas</span>
                    </h1>
                    <p className="text-slate-500 font-medium">Visualize your workflow.</p>
                </div>
                <div className="flex -space-x-2">
                    {/* Fake Avatars for "Team" feel */}
                    {[1, 2, 3].map(i => (
                        <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-slate-200 flex items-center justify-center text-[10px] font-bold text-slate-500">
                            U{i}
                        </div>
                    ))}
                    <div className="w-8 h-8 rounded-full border-2 border-white bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-400 cursor-pointer hover:bg-slate-200 transition-colors">+</div>
                </div>
            </div>

            <div className="flex gap-8 min-w-[900px] h-[calc(100vh-200px)] pb-4">
                {/* To Do Column */}
                <Column
                    title="To Do"
                    tasks={getColumnExhaustive('todo')}
                    type="todo"
                    onDragOver={handleDragOver}
                    onDrop={handleDrop}
                    onDragStart={handleDragStart}
                    priorityColor={priorityColor}
                    colorClass="bg-slate-500"
                    headerInfo="Ideas & Backlog"
                />

                {/* In Progress Column */}
                <Column
                    title="In Progress"
                    tasks={getColumnExhaustive('in_progress')}
                    type="in_progress"
                    onDragOver={handleDragOver}
                    onDrop={handleDrop}
                    onDragStart={handleDragStart}
                    priorityColor={priorityColor}
                    colorClass="bg-theme-primary"
                    headerInfo="Active Work"
                />

                {/* Done Column */}
                <Column
                    title="Done"
                    tasks={getColumnExhaustive('done')}
                    type="done"
                    onDragOver={handleDragOver}
                    onDrop={handleDrop}
                    onDragStart={handleDragStart}
                    priorityColor={priorityColor}
                    colorClass="bg-emerald-500"
                    isDone={true}
                    headerInfo="Completed"
                />
            </div>
        </div>
    );
};

// Extracted Column Component for cleaner code
const Column = ({ title, tasks, type, onDragOver, onDrop, onDragStart, priorityColor, colorClass, isDone, headerInfo }: any) => (
    <div
        className="flex-1 flex flex-col group/col"
        onDragOver={onDragOver}
        onDrop={(e) => onDrop(e, type)}
    >
        {/* Floating Header */}
        <div className={`mb-4 p-4 rounded-2xl bg-white/60 backdrop-blur-xl border border-white/40 shadow-sm flex items-center justify-between transition-all group-hover/col:translate-y-[-2px] group-hover/col:shadow-md`}>
            <div>
                <h3 className="font-bold text-slate-800 flex items-center gap-2">
                    <div className={`w-2.5 h-2.5 rounded-full ${colorClass} ${type === 'in_progress' ? 'animate-pulse' : ''}`}></div>
                    {title}
                </h3>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider ml-4.5 mt-0.5">{headerInfo}</p>
            </div>
            <span className="bg-slate-100 text-slate-500 px-2.5 py-1 rounded-lg text-xs font-bold">{tasks.length}</span>
        </div>

        {/* Droppable Area */}
        <div className={`flex-1 rounded-[2rem] p-3 transition-colors ${tasks.length === 0 ? 'bg-slate-50/30 border-2 border-dashed border-slate-200' : 'bg-transparent'}`}>
            <div className="space-y-4 h-full overflow-y-auto custom-scrollbar pr-1 pb-1">
                {tasks.length > 0 ? (
                    tasks.map((task: Task) => (
                        <KanbanCard key={task.id} task={task} onDragStart={onDragStart} priorityColor={priorityColor} isDone={isDone} />
                    ))
                ) : (
                    <div className="h-full flex flex-col items-center justify-center text-slate-300">
                        <div className="w-12 h-12 rounded-full bg-slate-100/50 flex items-center justify-center mb-2">
                            <PlusIcon size={20} className="text-slate-300" />
                        </div>
                        <p className="text-sm font-medium">Empty</p>
                    </div>
                )}
            </div>
        </div>
    </div>
);

// Helper function to format date
const formatTaskDate = (dueDate: unknown): string => {
    try {
        const date = typeof dueDate === 'object' && dueDate !== null && 'seconds' in dueDate
            ? new Date((dueDate as any).seconds * 1000)
            : new Date(dueDate as any);
        return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    } catch {
        return 'Invalid date';
    }
};

// Helper Card Component
const KanbanCard = ({ task, onDragStart, priorityColor, isDone }: { task: Task, onDragStart: (e: React.DragEvent, id: string) => void, priorityColor: (p: string) => string, isDone?: boolean }) => {
    return (
        <div
            draggable
            onDragStart={(e) => onDragStart(e, task.id)}
            className={`
                relative bg-white/80 backdrop-blur-sm p-4 rounded-2xl border border-white/50 
                cursor-grab active:cursor-grabbing hover:shadow-xl hover:shadow-indigo-500/5 hover:-translate-y-1 
                transition-all duration-300 group
                ${isDone ? 'opacity-70 grayscale-[0.3]' : 'shadow-sm'}
            `}
        >
            <div className="flex items-start justify-between gap-3 mb-3">
                <p className={`text-sm font-bold leading-relaxed ${isDone ? 'line-through text-slate-400' : 'text-slate-700'}`}>
                    {task.text}
                </p>
                <div className={`w-2 h-2 rounded-full shrink-0 mt-1.5 ${priorityColor(task.priority || 'medium')}`}></div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-bold bg-slate-100/80 text-slate-500 px-2 py-1 rounded-lg border border-slate-200/50">
                    {task.categoryId}
                </span>
                {task.tags?.map(tag => (
                    <span key={tag} className="text-[10px] font-bold bg-indigo-50/80 text-indigo-500 px-2 py-1 rounded-lg border border-indigo-100/50">
                        #{tag}
                    </span>
                ))}
            </div>

            {(task.dueDate ? (
                <div className="absolute -bottom-3 right-4 bg-white shadow-sm border border-slate-100 px-2 py-0.5 rounded-full flex items-center gap-1">
                    <CalendarIcon size={10} className="text-slate-400" />
                    <span className="text-[10px] font-bold text-slate-500">
                        {formatTaskDate(task.dueDate)}
                    </span>
                </div>
            ) : null) as React.ReactNode}
        </div>
    );
};

export default KanbanBoard;
