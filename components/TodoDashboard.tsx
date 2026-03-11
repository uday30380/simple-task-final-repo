import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Task, FilterType, Priority, Category, Attachment, Recurrence, View } from '../types';
import TaskItem from './TaskItem';
import Testimonials from './Testimonials';

import { SearchIcon, FilterIcon, PlusIcon, CalendarIcon, ArrowRightIcon } from './Icons';
import { useSound } from '../hooks/useSound';
import { useGamification } from '../hooks/useGamification';
import { useTaskReminders } from '../hooks/useTaskReminders';
import { db } from '../utils/firebase';
import { logUserActivity } from '../utils/activityLogger';
import { useAuth } from '../context/AuthContext';
import { collection, query, where, onSnapshot, doc, updateDoc, addDoc, orderBy } from 'firebase/firestore';

interface TodoDashboardProps {
  onNavigate?: (view: View) => void;
}

const TodoDashboard: React.FC<TodoDashboardProps> = () => {
  const { user, userStats } = useAuth();
  const { play, enabled: soundEnabled } = useSound();
  const { addXP } = useGamification();
  const [tasks, setTasks] = useState<Task[]>([]);

  // Filtering & Sorting State
  const [statusFilter, setStatusFilter] = useState<FilterType>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy] = useState<'createdAt' | 'dueDate' | 'priority'>('createdAt');
  const [filterCategory] = useState<Category | 'All'>('All');
  const [filterPriority] = useState<Priority | 'All'>('All');
  const [filterTag, setFilterTag] = useState<string | null>(null);

  // Form State
  const [inputText, setInputText] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [category, setCategory] = useState<Category>('Personal');
  const [recurrence, setRecurrence] = useState<Recurrence>('none');
  const [dueDate, setDueDate] = useState<string>('');
  const [attachments, setAttachments] = useState<Attachment[]>([]);



  // Connection Error
  const [connectionError, setConnectionError] = useState<string | null>(null);

  // Refs
  const dragItem = useRef<string | null>(null);

  // Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        const searchInput = document.querySelector('input[type="text"][placeholder*="Search"]') as HTMLInputElement;
        if (searchInput) searchInput.focus();
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
        e.preventDefault();
        const inputArea = document.querySelector('input[placeholder*="What needs to be done?"]') as HTMLInputElement;
        if (inputArea) {
          inputArea.focus();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Firestore Subscription
  useEffect(() => {
    if (!user) {
      setTimeout(() => setTasks([]), 0);
      return;
    }

    const q = query(
      collection(db, 'tasks'),
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      setConnectionError(null);
      const taskList: Task[] = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as Task));
      setTasks(taskList);
    }, (error) => {
      console.error("Connection FAILED:", error);
      if (error.code === 'permission-denied') setConnectionError("Permission Denied");
      else if (error.message.includes("Offline")) setConnectionError("Network Error");
      else setConnectionError(`Sync Blocked: ${error.message}`);
    });

    return () => unsubscribe();
  }, [user]);

  // React Reminders Hook
  useTaskReminders(tasks);

  // --- Actions ---

  const addTask = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim() || !user) return;

    if (!dueDate) {
      alert("Please select a date and time for the task! It is compulsory.");
      return;
    }

    try {
      play('pop');
      const tagRegex = /#(\w+)/g;
      const tags: string[] = [];
      let match;
      while ((match = tagRegex.exec(inputText)) !== null) {
        tags.push(match[1]);
      }
      const cleanText = inputText.replace(tagRegex, '').trim() || inputText;

      const newTask = {
        text: cleanText,
        completed: false,
        status: 'todo',
        tags: tags,
        createdAt: Date.now(),
        dueDate: dueDate ? new Date(dueDate).getTime() : undefined,
        priority,
        categoryId: category,
        recurrence,
        subtasks: [],
        attachments: attachments,
        userId: user.uid
      };

      await addDoc(collection(db, 'tasks'), newTask);
      await logUserActivity(user.uid, 'TASK_CREATE', `Created task: "${cleanText}"`, { priority, category });

      // Email Automation
      import('../utils/emailService').then(({ sendTaskCreatedEmail }) => {
        sendTaskCreatedEmail({ ...newTask, id: 'temp-id' } as any, user as any);
      }).catch(err => console.error("Failed to load email service", err));

      setInputText('');
      setAttachments([]);
      setDueDate('');
      setRecurrence('none');
    } catch (error) {
      console.error("Error adding task:", error);
    }
  };

  const handleDragStart = (_: React.DragEvent, id: string) => {
    dragItem.current = id;
  };
  const handleDragEnter = (e: React.DragEvent) => e.preventDefault();
  const handleDrop = (e: React.DragEvent) => e.preventDefault();

  // --- Subtask & Task Management Helpers ---

  const toggleTask = async (id: string) => {
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    try {
      const newVal = !task.completed;
      // Play sound if completing
      if (newVal) play('success');
      const taskRef = doc(db, 'tasks', id);
      await updateDoc(taskRef, {
        completed: newVal,
        status: newVal ? 'done' : 'todo',
        subtasks: (task.subtasks || []).map(s => ({ ...s, completed: newVal }))
      });

      // Gamification Logic via Hook
      if (newVal && user) {
        await addXP(10, "Task Completed");
        await logUserActivity(user.uid, 'TASK_COMPLETE', `Completed task: "${task.text}"`);

        // Email Automation
        import('../utils/emailService').then(({ sendTaskCompletedEmail }) => {
          sendTaskCompletedEmail(task, user as any);
        }).catch(err => console.error("Failed to load email service", err));
      }

      // ... (recurring task logic)
      if (newVal && task.recurrence && task.recurrence !== 'none') {
        const currentDueDate = typeof task.dueDate === 'number' ? task.dueDate : (task.dueDate ? new Date(task.dueDate as string | number | Date).getTime() : Date.now());
        const nextDate = new Date(currentDueDate);
        if (task.recurrence === 'daily') nextDate.setDate(nextDate.getDate() + 1);
        if (task.recurrence === 'weekly') nextDate.setDate(nextDate.getDate() + 7);
        if (task.recurrence === 'monthly') nextDate.setMonth(nextDate.getMonth() + 1);

        const recurringTask = {
          ...task,
          id: undefined, // Create new ID
          text: task.text, // Keep same text
          completed: false, // Reset completion
          createdAt: Date.now(),
          dueDate: nextDate.getTime(),
          subtasks: (task.subtasks || []).map(s => ({ ...s, completed: false, id: crypto.randomUUID() })), // Reset subtasks
          // Ensure we don't copy the id
        };
        const { id, ...taskData } = recurringTask;
        await addDoc(collection(db, 'tasks'), taskData);
      }
    } catch (error) {
      console.error("Error toggling task:", error);
    }
  };

  const addSubtask = async (taskId: string, text: string) => {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    try {
      const newSubtasks = [...(task.subtasks || []), { id: crypto.randomUUID(), text, completed: false }];
      const taskRef = doc(db, 'tasks', taskId);
      await updateDoc(taskRef, {
        subtasks: newSubtasks,
        completed: false // Re-open task if subtask added
      });
    } catch (error) {
      console.error("Error adding subtask:", error);
    }
  };

  const toggleSubtask = async (taskId: string, subId: string) => {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    try {
      const currentSubs = task.subtasks || [];
      const newSubs = currentSubs.map(s => s.id === subId ? { ...s, completed: !s.completed } : s);
      const allCompleted = newSubs.length > 0 && newSubs.every(s => s.completed);
      const taskRef = doc(db, 'tasks', taskId);

      await updateDoc(taskRef, {
        subtasks: newSubs, // Fix: Use newSubs here
        completed: allCompleted
      });
    } catch (error) {
      console.error("Error toggling subtask:", error);
    }
  };

  const deleteSubtask = async (taskId: string, subId: string) => {
    const task = tasks.find(t => t.id === taskId);
    if (!task || !task.subtasks) return;

    try {
      const newSubs = (task.subtasks || []).filter(s => s.id !== subId);
      const taskRef = doc(db, 'tasks', taskId);
      await updateDoc(taskRef, {
        subtasks: newSubs
      });
    } catch (error) {
      console.error("Error deleting subtask:", error);
    }
  };

  const duplicateTask = async (taskId: string) => {
    const taskToDuplicate = tasks.find(t => t.id === taskId);
    if (!taskToDuplicate || !user) return;

    try {
      const newTask = {
        ...taskToDuplicate,
        text: `${taskToDuplicate.text} (Copy)`,
        createdAt: Date.now(),
        subtasks: taskToDuplicate.subtasks ? taskToDuplicate.subtasks.map(s => ({ ...s, id: crypto.randomUUID() })) : [],
        attachments: taskToDuplicate.attachments ? taskToDuplicate.attachments.map(a => ({ ...a, id: crypto.randomUUID() })) : [],
        userId: user.uid
      };
      // Remove ID from copy before adding
      const { id, ...taskData } = newTask; // eslint-disable-line @typescript-eslint/no-unused-vars
      await addDoc(collection(db, 'tasks'), taskData);
    } catch (error) {
      console.error("Error duplicating task:", error);
    }
  };



  // Add deleteTask with soft delete logic (isTrash)
  const deleteTask = async (id: string) => {
    try {
      await updateDoc(doc(db, 'tasks', id), { isTrash: true, deletedAt: Date.now() });
      if (user) await logUserActivity(user.uid, 'TASK_DELETE', `Deleted task (Moved to Trash)`);
      play('delete');
    } catch (error) {
      console.error("Error moving task to trash:", error);
    }
  };

  const archiveTask = async (id: string) => {
    try {
      await updateDoc(doc(db, 'tasks', id), { isArchived: true, archivedAt: Date.now() });
      if (soundEnabled) play('pop');
    } catch (error) {
      console.error("Error archiving task:", error);
    }
  };

  const unarchiveTask = async (id: string) => {
    try {
      await updateDoc(doc(db, 'tasks', id), { isArchived: false, archivedAt: null });
      if (soundEnabled) play('pop');
    } catch (error) {
      console.error("Error unarchiving task:", error);
    }
  };

  const filteredTasks = useMemo(() => {
    let result = tasks.filter(t => !t.isTrash); // Always exclude trash from main dashboard unless we want a Trash view

    if (statusFilter === 'archived') {
      result = result.filter(t => t.isArchived);
    } else {
      result = result.filter(t => !t.isArchived); // Exclude archived from other views

      // 1. Status Filter
      if (statusFilter === 'completed') result = result.filter(t => t.completed);
      if (statusFilter === 'pending') result = result.filter(t => !t.completed);
    }

    // 2. Search
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(t =>
        t.text.toLowerCase().includes(q) ||
        (t.subtasks && t.subtasks.some(s => s.text.toLowerCase().includes(q)))
      );
    }

    // 3. Category Filter
    if (filterCategory !== 'All') {
      result = result.filter(t => t.categoryId === filterCategory);
    }

    // 4. Priority Filter
    if (filterPriority !== 'All') {
      result = result.filter(t => t.priority === filterPriority);
    }

    // 5. Tag Filter
    if (filterTag) {
      result = result.filter(t => t.tags && t.tags.includes(filterTag));
    }

    // 5. Sorting
    result = [...result].sort((a, b) => {
      if (sortBy === 'createdAt') {
        const dateA = typeof a.createdAt === 'number' ? a.createdAt : 0;
        const dateB = typeof b.createdAt === 'number' ? b.createdAt : 0;
        return dateB - dateA; // Newest first
      }
      if (sortBy === 'dueDate') {
        const dateA = typeof a.dueDate === 'number' ? a.dueDate : (a.dueDate ? new Date(a.dueDate as string | number | Date).getTime() : Infinity);
        const dateB = typeof b.dueDate === 'number' ? b.dueDate : (b.dueDate ? new Date(b.dueDate as string | number | Date).getTime() : Infinity);

        if (dateA === Infinity) return 1;
        if (dateB === Infinity) return -1;
        return dateA - dateB; // Earliest first
      }
      if (sortBy === 'priority') {
        // Priority Map
        const map: Record<string, number> = { critical: 4, high: 3, medium: 2, low: 1 };
        const pA = a.priority ? map[a.priority] || 1 : 1;
        const pB = b.priority ? map[b.priority] || 1 : 1;
        return pB - pA; // High to Low
      }
      return 0;
    });


    return result;
  }, [tasks, statusFilter, searchQuery, filterCategory, filterPriority, filterTag, sortBy]);



  const greeting = useMemo(() => "Welcome", []);

  return (
    <div className="w-full max-w-[1600px] mx-auto animate-fade-in relative z-0 pb-12">
      {/* Background Blobs */}
      <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-theme-primary/5 rounded-full blur-[100px] -z-10 pointer-events-none animate-pulse-slow"></div>
      <div className="absolute top-40 right-40 w-[300px] h-[300px] bg-amber-400/5 rounded-full blur-[100px] -z-10 pointer-events-none animate-pulse-slow" style={{ animationDelay: '2s' }}></div>

      {/* Header Greeting */}
      <div className="mb-8 mt-2 flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-black text-slate-800 tracking-tight">
            {greeting}, <span className="text-transparent bg-clip-text bg-gradient-to-r from-theme-primary to-theme-accent">{user?.displayName?.split(' ')[0] || 'Friend'}</span>! 👋
          </h1>
          <p className="text-slate-500 font-medium mt-2 text-lg">Here's your daily overview.</p>
        </div>

        <div className="hidden lg:flex items-center gap-4">
          <div className="bg-white/60 backdrop-blur-md px-4 py-2 rounded-2xl border border-white/50 shadow-sm text-sm font-bold text-slate-500">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </div>
        </div>
      </div>

      {/* DEBUG: Connection Error Banner */}
      {connectionError && (
        <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-500 text-center animate-fade-in">
          <p className="font-bold">⚠️ Connection Failed</p>
          <p className="text-sm">{connectionError}</p>
        </div>
      )}

      <div className="flex flex-col gap-8">

        {/* --- MAGIC STATS ROW --- */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fade-in-up">
          {/* 1. Progress Card */}
          <div className="bg-white rounded-[2rem] p-6 shadow-xl shadow-orange-500/5 border border-orange-50 relative overflow-hidden group hover:-translate-y-1 transition-transform">
            <div className="absolute top-0 right-0 w-32 h-32 bg-orange-50 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2 group-hover:bg-orange-100 transition-colors"></div>
            <div className="relative z-10">
              <div className="flex justify-between items-start mb-4">
                <div className="p-3 bg-orange-100 text-orange-600 rounded-2xl">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v20" /><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></svg>
                </div>
                <span className="text-3xl font-black text-orange-900">{tasks.filter(t => !t.completed && !t.isTrash).length}</span>
              </div>
              <h3 className="font-bold text-slate-700">Tasks Pending</h3>
              <p className="text-xs text-slate-400 font-medium mt-1">Keep pushing forward!</p>
            </div>
          </div>

          {/* 2. Streak Card */}
          <div className="bg-white rounded-[2rem] p-6 shadow-xl shadow-orange-500/5 border border-orange-50 relative overflow-hidden group hover:-translate-y-1 transition-transform">
            <div className="absolute top-0 right-0 w-32 h-32 bg-orange-50 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2 group-hover:bg-orange-100 transition-colors"></div>
            <div className="relative z-10">
              <div className="flex justify-between items-start mb-4">
                <div className="p-3 bg-orange-100 text-orange-600 rounded-2xl">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.148-.224-4.078.397-5.401A1 1 0 0 1 11.45 3c.39 0 .74.29.15.54 1.708 1.023 2.518 2.54 2.85 4.385.15 1.15-.36 1.9-1.07 2.015-1.05.2-1.93.95-1.6 2.065.29.985 1.25 1.48 2.1 1.7a2.5 2.5 0 0 0 1.95 2.45" /><path d="M8.5 2.5v.01" /><path d="M11 6c-2.5 0-4.5 2.5-4.5 5 0 2 2.5 4 4.5 4" /></svg>
                </div>
                <span className="text-3xl font-black text-orange-600">{userStats?.streak || 0}</span>
              </div>
              <h3 className="font-bold text-slate-700">Day Streak</h3>
              <p className="text-xs text-slate-400 font-medium mt-1">Consistency is key!</p>
            </div>
          </div>

          {/* 3. Completed Card */}
          <div className="bg-white rounded-[2rem] p-6 shadow-xl shadow-emerald-500/5 border border-emerald-50 relative overflow-hidden group hover:-translate-y-1 transition-transform">
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-50 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2 group-hover:bg-emerald-100 transition-colors"></div>
            <div className="relative z-10">
              <div className="flex justify-between items-start mb-4">
                <div className="p-3 bg-emerald-100 text-emerald-600 rounded-2xl">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
                </div>
                <span className="text-3xl font-black text-emerald-900">{tasks.filter(t => t.completed && !t.isTrash).length}</span>
              </div>
              <h3 className="font-bold text-slate-700">Tasks Done</h3>
              <p className="text-xs text-slate-400 font-medium mt-1">Total completed tasks</p>
            </div>
          </div>
        </div>

        {/* CENTERED LAYOUT - Task List takes focus */}
        <div className="w-full max-w-4xl mx-auto space-y-8">
          {/* Dashboard Summary (Optional: Minimal stats row instead of big column) */}
          {/* Keeping it simple as per "remove this" instruction */}

          {/* Quick Add & Filter Bar */}
          <div className="bg-white/80 p-4 rounded-[30px] border border-white/50 shadow-xl shadow-slate-200/50 flex flex-col sm:flex-row items-center justify-between gap-4 sticky top-4 z-20 backdrop-blur-2xl transition-all duration-300 hover:shadow-2xl hover:shadow-theme-primary/5">
            <div className="relative group flex-1 w-full sm:w-auto">
              <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-theme-primary transition-colors" size={20} />
              <input
                type="text"
                placeholder="Search tasks..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-slate-50/50 border border-slate-100 rounded-2xl text-slate-700 focus:ring-4 focus:ring-theme-primary/10 focus:border-theme-primary/50 focus:bg-white transition-all outline-none font-medium"
              />
            </div>

            <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto no-scrollbar">
              <button
                onClick={() => setStatusFilter('all')}
                className={`px-4 py-2 rounded-xl text-sm font-bold transition-all whitespace-nowrap flex items-center gap-2 ${statusFilter === 'all' ? 'bg-theme-primary text-white shadow-md shadow-theme-primary/30' : 'text-slate-500 hover:bg-slate-50'}`}
              >
                All <span className={`px-1.5 py-0.5 rounded-md text-[10px] ${statusFilter === 'all' ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'}`}>{tasks.filter(t => !t.isTrash && !t.isArchived).length}</span>
              </button>
              <button
                onClick={() => setStatusFilter('pending')}
                className={`px-4 py-2 rounded-xl text-sm font-bold transition-all whitespace-nowrap flex items-center gap-2 ${statusFilter === 'pending' ? 'bg-theme-primary text-white shadow-md shadow-theme-primary/30' : 'text-slate-500 hover:bg-slate-50'}`}
              >
                Pending <span className={`px-1.5 py-0.5 rounded-md text-[10px] ${statusFilter === 'pending' ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'}`}>{tasks.filter(t => !t.isTrash && !t.isArchived && !t.completed).length}</span>
              </button>
              <button
                onClick={() => setStatusFilter('completed')}
                className={`px-4 py-2 rounded-xl text-sm font-bold transition-all whitespace-nowrap flex items-center gap-2 ${statusFilter === 'completed' ? 'bg-theme-primary text-white shadow-md shadow-theme-primary/30' : 'text-slate-500 hover:bg-slate-50'}`}
              >
                Done <span className={`px-1.5 py-0.5 rounded-md text-[10px] ${statusFilter === 'completed' ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'}`}>{tasks.filter(t => !t.isTrash && !t.isArchived && t.completed).length}</span>
              </button>
              <button
                onClick={() => setStatusFilter('archived')}
                className={`px-4 py-2 rounded-xl text-sm font-bold transition-all whitespace-nowrap flex items-center gap-2 ${statusFilter === 'archived' ? 'bg-theme-primary text-white shadow-md shadow-theme-primary/30' : 'text-slate-500 hover:bg-slate-50'}`}
              >
                Archived <span className={`px-1.5 py-0.5 rounded-md text-[10px] ${statusFilter === 'archived' ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'}`}>{tasks.filter(t => t.isArchived).length}</span>
              </button>



              <button
                onClick={() => {
                  // Export Logic
                  const headers = ['Title', 'Status', 'Priority', 'Category', 'Due Date'];
                  const csvContent = [
                    headers.join(','),
                    ...tasks.map(t => [
                      `"${t.text.replace(/"/g, '""')}"`,
                      t.completed ? 'Completed' : 'Pending',
                      t.priority || 'medium',
                      t.categoryId,
                      t.dueDate ? new Date(t.dueDate as string | number | Date).toLocaleDateString() : ''
                    ].join(','))
                  ].join('\n');

                  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
                  const link = document.createElement('a');
                  link.href = URL.createObjectURL(blob);
                  link.download = `tasks-${new Date().toISOString().split('T')[0]}.csv`;
                  link.click();
                  play('pop');
                }}
                className="ml-2 w-10 h-10 flex items-center justify-center bg-white text-slate-500 rounded-full shadow-sm border border-slate-200 hover:bg-slate-50 hover:text-theme-primary transition-all"
                title="Export to CSV"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" x2="12" y1="15" y2="3" /></svg>
              </button>

              {/* Add Task Trigger (Expandable?) */}
              <button
                onClick={() => document.getElementById('task-input')?.focus()}
                className="ml-2 w-10 h-10 flex items-center justify-center bg-theme-dark text-white rounded-full shadow-lg hover:scale-110 transition-transform"
              >
                <PlusIcon size={20} />
              </button>
            </div>
          </div>

          {/* Quick Add Input (Premium Floating) */}
          <div className="relative group z-10">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-theme-primary/30 to-theme-accent/30 rounded-[32px] blur opacity-30 group-hover:opacity-60 transition duration-500"></div>
            <div className="relative bg-white/60 backdrop-blur-xl p-1 rounded-[30px] border border-white/60 shadow-xl shadow-theme-primary/5 transition-all focus-within:ring-2 focus-within:ring-theme-primary/20 focus-within:scale-[1.01]">
              <div className="flex flex-col md:flex-row gap-4 p-4">
                {/* Left Icon */}
                <div className="hidden md:flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-br from-theme-primary to-theme-accent text-white shadow-lg shadow-theme-primary/30 shrink-0">
                  <PlusIcon size={24} />
                </div>

                <div className="flex-1 space-y-3">
                  <input
                    id="task-input"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="What needs to be done?"
                    className="w-full bg-transparent border-none text-xl font-bold placeholder-slate-400 focus:outline-none focus:ring-0 text-slate-800 font-sans"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        addTask();
                      }
                    }}
                    autoComplete="off"
                  />

                  {/* Magic Wand Button */}
                  <button
                    onClick={() => {
                      const suggestions = [
                        "Drink a glass of water 💧",
                        "Read 10 pages of a book 📖",
                        " stretch for 5 minutes 🧘",
                        "Clean my workspace 🧹",
                        "Call a loved one 📞",
                        "Review my goals for the week 🎯",
                        "Take a deep breath and smile 😊",
                        "Reply to pending emails 📧",
                        "Write down 3 things I'm grateful for 🙏"
                      ];
                      const randomTask = suggestions[Math.floor(Math.random() * suggestions.length)];
                      setInputText(randomTask);
                      play('pop');
                    }}
                    className="absolute right-4 top-4 text-slate-300 hover:text-theme-primary transition-colors hover:scale-110 active:scale-95 duration-200"
                    title="Need inspiration? Click for a Magic Task Suggestion!"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-wand-2"><path d="m21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2.36 18.64a1.21 1.21 0 0 0 0 1.72l1.28 1.28a1.2 1.2 0 0 0 1.72 0L21.64 5.36a1.2 1.2 0 0 0 0-1.72Z" /><path d="m14 7 3 3" /><path d="M5 6v4" /><path d="M19 14v4" /><path d="M10 2v2" /><path d="M7 8H3" /><path d="M21 16h-4" /><path d="M11 3H9" /></svg>
                  </button>

                  {/* Controls Row */}
                  <div className="flex flex-wrap items-center gap-3">
                    {/* Date Picker (Custom Style) */}
                    <div className="relative group/date">
                      <input
                        type="datetime-local"
                        value={dueDate}
                        onChange={(e) => setDueDate(e.target.value)}
                        className="pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 focus:outline-none focus:border-theme-primary focus:bg-white transition-all cursor-pointer"
                      />
                      <div className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                        <CalendarIcon size={14} />
                      </div>
                    </div>

                    {/* Priority Select */}
                    <select
                      value={priority}
                      onChange={(e) => setPriority(e.target.value as Priority)}
                      className={`text-xs font-bold px-3 py-1.5 rounded-xl border focus:outline-none cursor-pointer uppercase tracking-wider
                          ${priority === 'high' ? 'bg-red-50 text-red-500 border-red-200' :
                          priority === 'medium' ? 'bg-amber-50 text-amber-500 border-amber-200' :
                            'bg-emerald-50 text-emerald-500 border-emerald-200'}
                        `}
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                    </select>

                    {/* Category Select */}
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as Category)}
                      className="text-xs font-bold px-3 py-1.5 rounded-xl bg-slate-50 text-slate-600 border border-slate-200 focus:outline-none focus:border-theme-primary focus:bg-white cursor-pointer"
                    >
                      <option value="Personal">Personal</option>
                      <option value="Work">Work</option>
                      <option value="Study">Study</option>
                      <option value="Shopping">Shopping</option>
                    </select>

                    <div className="flex-1"></div>

                    <button
                      onClick={() => {
                        if (!inputText.trim()) {
                          alert("Please enter a task description!");
                          return;
                        }
                        addTask();
                      }}
                      className="px-6 py-2 bg-slate-900 hover:bg-theme-primary text-white text-sm font-bold rounded-xl shadow-lg hover:shadow-theme-primary/40 transition-all duration-300 active:scale-95 flex items-center gap-2"
                      aria-label="Add Task"
                    >
                      Add Task <ArrowRightIcon size={14} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Task List */}
          <div className="space-y-3 pb-20">
            {filteredTasks.length > 0 ? (
              filteredTasks.map((task, index) => (
                <div key={task.id} className="animate-fade-in-up" style={{ animationDelay: `${index * 0.05}s` }}>
                  <TaskItem
                    task={task}
                    index={index}
                    onToggle={toggleTask}
                    onDelete={(id) => deleteTask(id)} // Soft delete
                    onEdit={(id, updates) => {
                      const taskRef = doc(db, 'tasks', id);
                      // If updating due date, reset notification flag
                      if (updates.dueDate) {
                        updates.deadlineNotified = false;
                      }
                      updateDoc(taskRef, updates);
                    }}
                    onAddSubtask={addSubtask}
                    onToggleSubtask={toggleSubtask}
                    onDeleteSubtask={deleteSubtask}
                    onDuplicate={duplicateTask}
                    onArchive={archiveTask}
                    onUnarchive={unarchiveTask}
                    onTagClick={setFilterTag}
                    draggable={true}
                    onDragStart={handleDragStart}
                    onDragOver={handleDragEnter}
                    onDrop={handleDrop}
                  />
                </div>
              ))
            ) : (
              <div className="text-center py-24 flex flex-col items-center animate-fade-in relative z-0">
                {/* Decorative background element */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-theme-primary/5 rounded-full blur-3xl -z-10 animate-pulse-slow"></div>

                <div className="w-40 h-40 bg-white border border-slate-100 rounded-[2rem] flex items-center justify-center shadow-xl shadow-slate-200/50 mb-8 relative overflow-hidden group rotate-3 hover:rotate-6 transition-transform duration-500">
                  <div className="absolute inset-0 bg-gradient-to-br from-theme-primary/5 to-theme-accent/5 opacity-50"></div>
                  <FilterIcon size={64} className="text-slate-300 group-hover:text-theme-primary/50 transition-colors duration-500" />

                  {/* Floating particles */}
                  <div className="absolute top-4 right-4 w-3 h-3 bg-theme-primary/20 rounded-full animate-bounce delay-100"></div>
                  <div className="absolute bottom-6 left-6 w-2 h-2 bg-theme-accent/20 rounded-full animate-bounce delay-300"></div>
                </div>

                <h3 className="text-2xl font-black text-slate-800 tracking-tight mb-3">
                  {searchQuery
                    ? `No tasks found for "${searchQuery}"`
                    : (tasks.filter(t => !t.isTrash).length === 0 ? `Welcome, ${user?.displayName?.split(' ')[0] || 'Friend'}! 👋` : "All Caught Up!")}
                </h3>
                <p className="text-slate-500 font-medium max-w-xs mx-auto leading-relaxed">
                  {searchQuery
                    ? "Try adjusting your search terms or filters."
                    : (tasks.filter(t => !t.isTrash).length === 0
                      ? "Your journey to productivity starts here. Add your first task above to get started!"
                      : "You've crushed all your tasks for now. Time to relax or...")}
                </p>

                {!searchQuery && (
                  <button
                    onClick={() => document.querySelector<HTMLButtonElement>('button[title="Magic Task Suggestion"]')?.click()}
                    className="mt-6 px-6 py-2.5 bg-white border border-slate-200 text-slate-600 font-bold rounded-xl shadow-sm hover:shadow-md hover:border-theme-primary/30 hover:text-theme-primary transition-all flex items-center gap-2 group/btn"
                  >
                    <span>Wave the Magic Wand</span>
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-wand-2 group-hover/btn:rotate-12 transition-transform"><path d="m21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2.36 18.64a1.21 1.21 0 0 0 0 1.72l1.28 1.28a1.2 1.2 0 0 0 1.72 0L21.64 5.36a1.2 1.2 0 0 0 0-1.72Z" /><path d="m14 7 3 3" /><path d="M5 6v4" /><path d="M19 14v4" /><path d="M10 2v2" /><path d="M7 8H3" /><path d="M21 16h-4" /><path d="M11 3H9" /></svg>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>



      {/* Community / Testimonials Section */}
      <div className="mt-12">
        <Testimonials />
      </div>

    </div >
  );
};

export default TodoDashboard;