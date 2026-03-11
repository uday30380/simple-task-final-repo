import React, { useState, useEffect } from 'react';
import { Task, Priority, Category, Recurrence, Comment } from '../types';
import { db } from '../utils/firebase';
import { collection, query, orderBy, onSnapshot, addDoc, serverTimestamp } from 'firebase/firestore';
import {
  TrashIcon, CheckIcon, CalendarIcon, ChevronDownIcon, ChevronRightIcon,
  UndoIcon, ArchiveIcon, CopyIcon, EditIcon, PlusIcon, XIcon,
  RepeatIcon, DragIcon, MessageIcon
} from './Icons';

interface TaskItemProps {
  task: Task;
  index: number;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (id: string, updates: Partial<Task>) => void;
  onAddSubtask: (taskId: string, text: string) => void;
  onToggleSubtask: (taskId: string, subId: string) => void;
  onDeleteSubtask: (taskId: string, subId: string) => void;
  onDuplicate: (taskId: string) => void;
  onArchive: (taskId: string) => void;
  onUnarchive?: (taskId: string) => void;
  onTagClick?: (tag: string) => void;
  draggable?: boolean;
  onDragStart?: (e: React.DragEvent, id: string) => void;
  onDragOver?: (e: React.DragEvent) => void;
  onDrop?: (e: React.DragEvent, id: string) => void;
  groupId?: string; // Optional: Only for group tasks
  currentUser?: { uid: string; displayName?: string | null; email?: string | null }; // Optional: Needed for commenting
}

const TaskItem: React.FC<TaskItemProps> = ({
  task,
  index,
  onToggle,
  onDelete,
  onEdit,
  onAddSubtask,
  onToggleSubtask,
  onDeleteSubtask,
  onDuplicate,
  onArchive,
  onUnarchive,
  onTagClick,
  draggable,
  onDragStart,
  onDragOver,
  onDrop,
  groupId,
  currentUser
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(task.text);
  const [subtaskText, setSubtaskText] = useState('');
  const [isExiting, setIsExiting] = useState(false);
  const [exitingSubtasks, setExitingSubtasks] = useState<Set<string>>(new Set());
  const [isClosingEdit, setIsClosingEdit] = useState(false);

  // Edit State
  const [editPriority, setEditPriority] = useState<Priority>(task.priority || 'medium');
  const [editCategory, setEditCategory] = useState<Category>((task.categoryId as Category) || 'Personal');
  const isoDueDate = task.dueDate ? new Date((task.dueDate as number) - (new Date().getTimezoneOffset() * 60000)).toISOString().slice(0, 16) : '';
  const [editDueDate, setEditDueDate] = useState(isoDueDate);
  const [editRecurrence, setEditRecurrence] = useState<Recurrence>(task.recurrence || 'none');

  // Comments State
  const [activeTab, setActiveTab] = useState<'subtasks' | 'comments'>('subtasks');
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');

  /* Removed redundant useEffect for state sync */

  // Load Comments when expanded
  useEffect(() => {
    if (!isExpanded || !groupId) return;

    const q = query(
      collection(db, 'groups', groupId, 'tasks', task.id, 'comments'),
      orderBy('createdAt', 'asc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as Comment));
      setComments(msgs);
    });

    return () => unsubscribe();
  }, [isExpanded, groupId, task.id]);


  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || !groupId || !currentUser) return;

    try {
      await addDoc(collection(db, 'groups', groupId, 'tasks', task.id, 'comments'), {
        text: newComment,
        userId: currentUser.uid,
        userDisplayName: currentUser.displayName || currentUser.email,
        createdAt: serverTimestamp()
      });
      setNewComment('');
    } catch (err) {
      console.error("Error adding comment:", err);
    }
  };

  const handleDelete = () => {
    setIsExiting(true);
    setTimeout(() => onDelete(task.id), 300);
  };

  const handleSubtaskDelete = (subId: string) => {
    setExitingSubtasks(prev => new Set(prev).add(subId));
    setTimeout(() => {
      onDeleteSubtask(task.id, subId);
      setExitingSubtasks(prev => {
        const next = new Set(prev);
        next.delete(subId);
        return next;
      });
    }, 300);
  };

  const startEdit = () => {
    setEditText(task.text);
    setEditPriority(task.priority || 'medium');
    setEditCategory((task.categoryId as Category) || 'Personal');
    setEditRecurrence(task.recurrence || 'none');
    setEditDueDate(task.dueDate ? new Date((task.dueDate as number) - (new Date().getTimezoneOffset() * 60000)).toISOString().slice(0, 16) : '');
    setIsEditing(true);
    setIsClosingEdit(false);
  };

  const closeEdit = (save: boolean) => {
    if (save) {
      onEdit(task.id, {
        text: editText,
        priority: editPriority,
        categoryId: editCategory,
        dueDate: editDueDate ? new Date(editDueDate).getTime() : undefined,
        recurrence: editRecurrence
      });
    } else {
      setEditText(task.text);
    }
    setIsClosingEdit(true);
    setTimeout(() => {
      setIsEditing(false);
      setIsClosingEdit(false);
    }, 200);
  };

  const priorityColors: Record<Priority, string> = {
    low: 'bg-emerald-50 text-emerald-600 border-emerald-200',
    medium: 'bg-amber-50 text-amber-600 border-amber-200',
    high: 'bg-rose-50 text-rose-600 border-rose-200',
    critical: 'bg-red-100 text-red-700 border-red-300 animate-pulse-slow'
  };

  const priorityBorderColors: Record<Priority, string> = {
    low: 'border-l-emerald-400',
    medium: 'border-l-amber-400',
    high: 'border-l-rose-500',
    critical: 'border-l-red-600'
  };

  const checkboxTheme = {
    checked: 'bg-emerald-500 border-emerald-500',
    unchecked: 'border-slate-300 hover:border-theme-primary',
    ring: 'focus:ring-emerald-500'
  };

  const [isOverdue, setIsOverdue] = useState(false);
  useEffect(() => {
    const checkOverdue = () => {
      // Create a new Date object to avoid impure calculations in render
      const now = Date.now();
      if (task.dueDate && !task.completed) {
        setIsOverdue((task.dueDate as number) < now);
      } else {
        setIsOverdue(false);
      }
    };
    checkOverdue();
    const timer = setInterval(checkOverdue, 60000); // Check every minute
    return () => clearInterval(timer);
  }, [task.dueDate, task.completed]);

  const dueDateStr = task.dueDate ? new Date(task.dueDate as number).toLocaleString(undefined, {
    month: 'short', day: 'numeric', hour: 'numeric', minute: 'numeric'
  }) : null;

  const totalSubtasks = (task.subtasks || []).length;
  const completedSubtasks = (task.subtasks || []).filter(s => s.completed).length;

  return (
    <div
      className={`group flex flex-col bg-white border border-slate-200/80 border-l-[4px] ${priorityBorderColors[task.priority || 'medium']} rounded-2xl shadow-sm hover:shadow-lg hover:border-slate-300 transition-all duration-300
        ${isExiting ? 'animate-leave' : 'animate-stagger'} 
        ${task.completed ? 'opacity-60 grayscale-[0.2]' : 'opacity-100'}`}
      style={{ animationDelay: index ? `${index * 0.05}s` : '0s', animationFillMode: 'both' }}
      draggable={draggable}
      onDragStart={(e) => onDragStart && onDragStart(e, task.id)}
      onDragOver={onDragOver}
      onDrop={(e) => {
        e.preventDefault();
        if (onDrop) onDrop(e, task.id);
      }}
    >
      <div className="p-4 sm:p-5 flex flex-wrap sm:flex-nowrap gap-3 sm:gap-4 items-start">
        {/* Drag Handle */}
        <div className="mt-1.5 cursor-grab text-slate-300 hover:text-slate-500 dark:hover:text-slate-400 hidden sm:block active:cursor-grabbing transition-colors">
          <DragIcon size={18} />
        </div>

        {/* Checkbox */}
        <button
          onClick={(e) => { e.stopPropagation(); onToggle(task.id); }}
          className={`mt-1 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-300 flex-shrink-0 ${task.completed ? 'bg-emerald-500 border-emerald-500 scale-110' : 'border-slate-300 hover:border-theme-primary hover:scale-105'}`}
        >
          {task.completed && <CheckIcon size={14} className="text-white stroke-[3] animate-check" />}
        </button>

        {/* Content */}
        <div className="flex-1 min-w-0 w-full sm:w-auto order-1 sm:order-none">
          {isEditing ? (
            <div className={`flex flex-col gap-4 ${isClosingEdit ? 'animate-fade-out' : 'animate-fade-in'}`}>
              <input
                type="text"
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                className="w-full px-4 py-3 text-slate-900 bg-slate-50 border border-theme-primary/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-theme-primary shadow-sm transition-all font-bold"
                autoFocus
                placeholder="Task description"
              />

              <div className="flex flex-wrap gap-2">
                <select
                  value={editPriority}
                  onChange={(e) => setEditPriority(e.target.value as Priority)}
                  className="text-sm px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 focus:ring-1 focus:ring-indigo-500 focus:outline-none cursor-pointer font-bold text-slate-700"
                >
                  <option value="low">Low Priority</option>
                  <option value="medium">Medium Priority</option>
                  <option value="high">High Priority</option>
                  <option value="critical">Critical Priority</option>
                </select>

                <select
                  value={editCategory}
                  onChange={(e) => setEditCategory(e.target.value as Category)}
                  className="text-sm px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 focus:ring-1 focus:ring-indigo-500 focus:outline-none cursor-pointer font-bold text-slate-700"
                >
                  <option value="Work">Work</option>
                  <option value="Study">Study</option>
                  <option value="Personal">Personal</option>
                  <option value="Shopping">Shopping</option>
                  <option value="Other">Other</option>
                </select>

                <select
                  value={editRecurrence}
                  onChange={(e) => setEditRecurrence(e.target.value as Recurrence)}
                  className="text-sm px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 focus:ring-1 focus:ring-indigo-500 focus:outline-none cursor-pointer font-bold text-slate-700"
                >
                  <option value="none">No Repeat</option>
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                </select>

                <input
                  type="datetime-local"
                  value={editDueDate}
                  onChange={(e) => setEditDueDate(e.target.value)}
                  className="text-sm px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 focus:ring-1 focus:ring-indigo-500 focus:outline-none text-slate-700 font-bold cursor-pointer"
                />
              </div>

              <div className="flex gap-2">
                <button onClick={() => closeEdit(true)} className="px-4 py-2 bg-theme-primary text-white rounded-xl font-bold hover:bg-theme-primary/90 transition-colors shadow-sm">Save</button>
                <button onClick={() => closeEdit(false)} className="px-4 py-2 bg-slate-200 text-slate-700 rounded-xl font-bold hover:bg-slate-300 transition-colors shadow-sm">Cancel</button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <div className="flex flex-wrap gap-2 mb-2">
                <span className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-lg border shadow-sm ${priorityColors[task.priority || 'medium']}`}>
                  {task.priority}
                </span>
                <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-lg border bg-slate-100 text-slate-600 border-slate-200 shadow-sm">
                  {task.categoryId}
                </span>
                {task.tags && task.tags.map(tag => (
                  <span
                    key={tag}
                    onClick={(e) => { e.stopPropagation(); if (onTagClick) onTagClick(tag); }}
                    className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-lg border bg-indigo-50 text-indigo-600 border-indigo-100 shadow-sm ${onTagClick ? 'cursor-pointer hover:bg-indigo-100' : ''}`}
                  >
                    #{tag}
                  </span>
                ))}
              </div>

              <p
                className={`text-lg font-bold leading-snug break-words transition-all duration-300 select-text cursor-text ${task.completed ? 'text-slate-400 line-through decoration-slate-400/50' : 'text-slate-900'}`}
                onMouseDown={(e) => e.stopPropagation()}
              >
                {task.text}
              </p>

              <div className="flex flex-wrap items-center gap-3 mt-3">
                {dueDateStr && (
                  <span className={`flex items-center gap-1.5 text-xs font-semibold px-2 py-1 rounded-md border shadow-sm transition-colors ${isOverdue ? 'text-rose-600 border-rose-200 bg-rose-50' : 'text-slate-500 bg-slate-50 border-slate-200'}`}>
                    <CalendarIcon size={12} />
                    {dueDateStr}
                  </span>
                )}

                {(task.attachments || []).length > 0 && (
                  <span className="text-xs text-theme-primary flex items-center gap-1 font-semibold bg-theme-primary/10 px-2 py-1 rounded-md border border-theme-primary/10 shadow-sm">
                    📎 {(task.attachments || []).length}
                  </span>
                )}

                {task.recurrence && task.recurrence !== 'none' && (
                  <span className="text-xs text-indigo-600 flex items-center gap-1 font-semibold bg-indigo-50 px-2 py-1 rounded-md border border-indigo-100 shadow-sm capitalize">
                    <RepeatIcon size={12} /> {task.recurrence}
                  </span>
                )}

                {totalSubtasks > 0 && (
                  <span className={`text-xs px-2.5 py-1 rounded-full font-semibold transition-colors shadow-sm border ${completedSubtasks === totalSubtasks ? 'bg-green-50 text-green-700 border-green-200' : 'bg-slate-100 text-slate-600 border-slate-200'}`}>
                    {completedSubtasks}/{totalSubtasks} Subtasks
                  </span>
                )}

                {/* Comment Count Badge (Only if in group mode) */}
                {groupId && comments.length > 0 && (
                  <span className="text-xs text-blue-600 flex items-center gap-1 font-semibold bg-blue-50 px-2 py-1 rounded-md border border-blue-100 shadow-sm">
                    <MessageIcon size={12} /> {comments.length}
                  </span>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-all duration-300 sm:translate-x-2 sm:group-hover:translate-x-0 w-full sm:w-auto justify-end order-2 sm:order-none border-t sm:border-t-0 border-slate-100 pt-3 sm:pt-0 mt-2 sm:mt-0">
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className={`p-2 rounded-lg transition-colors ${isExpanded ? 'bg-theme-primary/10 text-theme-primary' : 'text-slate-400 hover:text-theme-primary hover:bg-theme-primary/10'}`}
            title="Toggle Subtasks"
          >
            {isExpanded ? <ChevronDownIcon size={18} /> : <ChevronRightIcon size={18} />}
          </button>

          {/* Quick Date Picker */}
          <div className="relative group/date">
            <button className="p-2 text-slate-400 hover:text-theme-primary hover:bg-theme-primary/10 rounded-lg transition-colors" title="Set Due Date">
              <CalendarIcon size={18} />
            </button>
            <input
              type="datetime-local"
              value={isoDueDate}
              onChange={(e) => {
                if (e.target.value) {
                  onEdit(task.id, { dueDate: new Date(e.target.value).getTime() });
                } else {
                  onEdit(task.id, { dueDate: undefined });
                }
              }}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              onClick={(e) => e.stopPropagation()}
            />
          </div>

          <button onClick={() => onDuplicate(task.id)} className="p-2 text-slate-400 hover:text-theme-primary hover:bg-theme-primary/10 rounded-lg transition-colors" title="Duplicate">
            <CopyIcon size={18} />
          </button>
          <button onClick={() => !task.completed && startEdit()} disabled={task.completed} className="p-2 text-slate-400 hover:text-theme-primary hover:bg-theme-primary/10 rounded-lg transition-colors disabled:opacity-30 disabled:hover:bg-transparent" title="Edit">
            <EditIcon size={18} />
          </button>

          {task.isArchived && onUnarchive ? (
            <button onClick={() => onUnarchive(task.id)} className="p-2 text-slate-400 hover:text-emerald-500 hover:bg-emerald-50 rounded-lg transition-colors" title="Unarchive">
              <UndoIcon size={18} />
            </button>
          ) : (
            <button onClick={() => onArchive(task.id)} className="p-2 text-slate-400 hover:text-amber-500 hover:bg-amber-50 rounded-lg transition-colors" title="Archive">
              <ArchiveIcon size={18} />
            </button>
          )}

          <button onClick={handleDelete} className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors" title="Delete">
            <TrashIcon size={18} />
          </button>
        </div>
      </div>

      {/* Expanded Content: Subtasks & Comments */}
      {isExpanded && (
        <div className="border-t border-slate-100 bg-slate-50/80 p-5 sm:pl-16 rounded-b-2xl animate-enter backdrop-blur-sm">

          {/* Tabs (Only if groupId is present) */}
          {groupId && (
            <div className="flex gap-4 mb-4 border-b border-slate-200">
              <button
                onClick={() => setActiveTab('subtasks')}
                className={`pb-2 text-sm font-bold transition-colors ${activeTab === 'subtasks' ? 'text-theme-primary border-b-2 border-theme-primary' : 'text-slate-400 hover:text-slate-600'}`}
              >
                Subtasks
              </button>
              <button
                onClick={() => setActiveTab('comments')}
                className={`pb-2 text-sm font-bold transition-colors ${activeTab === 'comments' ? 'text-theme-primary border-b-2 border-theme-primary' : 'text-slate-400 hover:text-slate-600'}`}
              >
                Comments ({comments.length})
              </button>
            </div>
          )}

          {/* Subtasks View */}
          {(!groupId || activeTab === 'subtasks') && (
            <>
              {/* Attachment Preview */}
              {(task.attachments || []).length > 0 && (
                <div className="mb-4">
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Attachments</p>
                  <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
                    {(task.attachments || []).map(att => (
                      <div key={att.id} className="w-20 h-20 flex-shrink-0 bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden group/att relative cursor-pointer hover:shadow-md transition-all">
                        {att.type.startsWith('image/')
                          ? <img src={att.data} alt={att.name} className="w-full h-full object-cover transition-transform duration-500 group-hover/att:scale-110" />
                          : <div className="w-full h-full flex flex-col items-center justify-center p-1"><span className="text-[10px] text-center text-slate-600 break-all line-clamp-2">{att.name}</span></div>
                        }
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-2 mb-4">
                {(task.subtasks || []).map((subtask) => (
                  <div
                    key={subtask.id}
                    className={`flex items-center gap-3 group/sub p-2 rounded-lg hover:bg-white border border-transparent hover:border-slate-100 transition-all ${exitingSubtasks.has(subtask.id) ? 'animate-leave' : 'animate-pop-in'}`}
                  >
                    <button
                      onClick={() => onToggleSubtask(task.id, subtask.id)}
                      className={`flex-shrink-0 flex items-center justify-center w-4 h-4 rounded border transition-all duration-200 shadow-sm
                            ${subtask.completed
                          ? `${checkboxTheme.checked} text-white`
                          : `bg-white border-slate-300 text-transparent ${checkboxTheme.unchecked}`}`}
                    >
                      <CheckIcon size={10} className={subtask.completed ? 'animate-scale-in' : 'opacity-0'} />
                    </button>
                    <span className={`flex-1 text-sm font-medium transition-all duration-300 ${subtask.completed ? 'text-slate-400 line-through' : 'text-slate-700'}`}>
                      {subtask.text}
                    </span>
                    <button
                      onClick={() => handleSubtaskDelete(subtask.id)}
                      className="opacity-0 group-hover/sub:opacity-100 text-slate-400 hover:text-rose-500 p-1.5 rounded-md hover:bg-rose-50 transition-all"
                    >
                      <XIcon size={14} />
                    </button>
                  </div>
                ))}
              </div>

              <form onSubmit={(e) => { e.preventDefault(); if (subtaskText.trim()) { onAddSubtask(task.id, subtaskText); setSubtaskText(''); } }} className="flex items-center gap-3 mt-2 bg-white p-2 rounded-lg border border-slate-200 shadow-sm focus-within:ring-2 focus-within:ring-theme-primary/20 focus-within:border-theme-primary transition-all">
                <PlusIcon size={16} className="text-slate-400" />
                <input
                  type="text"
                  value={subtaskText}
                  onChange={(e) => setSubtaskText(e.target.value)}
                  placeholder="Add a new subtask..."
                  className="flex-1 bg-transparent border-none text-sm py-1 focus:outline-none placeholder-slate-400 text-slate-700"
                />
                <button type="submit" disabled={!subtaskText.trim()} className="text-xs font-bold text-white bg-theme-primary px-3 py-1.5 rounded-md hover:bg-theme-primary/90 disabled:opacity-50 disabled:bg-slate-300 disabled:cursor-not-allowed uppercase tracking-wide transition-colors shadow-sm">Add</button>
              </form>
            </>
          )}

          {/* Comments View */}
          {groupId && activeTab === 'comments' && (
            <div className="space-y-4 animate-fade-in">
              <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                {comments.length > 0 ? comments.map(comment => (
                  <div key={comment.id} className={`flex flex-col gap-1 p-3 rounded-xl border ${comment.userId === currentUser?.uid ? 'bg-indigo-50 border-indigo-100 items-end' : 'bg-white border-slate-100 items-start'}`}>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold text-slate-500">{comment.userDisplayName || 'User'}</span>
                      <span className="text-[9px] text-slate-300">{comment.createdAt ? new Date(comment.createdAt.seconds * 1000).toLocaleString() : 'Just now'}</span>
                    </div>
                    <p className="text-sm text-slate-700 font-medium">{comment.text}</p>
                  </div>
                )) : (
                  <p className="text-center text-slate-400 text-xs py-4">No comments yet. Start the conversation!</p>
                )}
              </div>

              <form onSubmit={handleAddComment} className="flex flex-col gap-2">
                <textarea
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Write a comment..."
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-theme-primary/50 resize-none"
                  rows={2}
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={!newComment.trim()}
                    className="px-3 py-1.5 bg-theme-primary text-white text-xs font-bold rounded-lg hover:bg-theme-primary/90 disabled:opacity-50 transition-colors"
                  >
                    Post Comment
                  </button>
                </div>
              </form>
            </div>
          )}

        </div>
      )}
    </div>
  );
};

export default TaskItem;