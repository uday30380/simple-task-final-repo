import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { db } from '../utils/firebase';
import { collection, query, onSnapshot, orderBy, doc, getDoc, addDoc, serverTimestamp, updateDoc, deleteDoc, arrayUnion, arrayRemove, getDocs } from 'firebase/firestore';
import { Group, Task } from '../types';
import TaskItem from './TaskItem';
import { PlusIcon, ArrowRightIcon, UsersIcon, CopyIcon, UndoIcon, TrashIcon, LogOutIcon, XIcon } from './Icons';

interface GroupDetailsProps {
    groupId: string;
    onBack: () => void;
}

const GroupDetails: React.FC<GroupDetailsProps> = ({ groupId, onBack }) => {
    const { user } = useAuth();
    const [group, setGroup] = useState<Group | null>(null);
    const [viewMode, setViewMode] = useState<'details' | 'members'>('details');
    // Removed showMembersModal
    const [members, setMembers] = useState<{ id: string; email: string; displayName?: string }[]>([]);
    const [tasks, setTasks] = useState<Task[]>([]);
    const [newTaskText, setNewTaskText] = useState('');
    const [selectedAssignee, setSelectedAssignee] = useState('');
    const [newPriority, setNewPriority] = useState<'low' | 'medium' | 'high' | 'critical'>('medium');
    const [newDueDate, setNewDueDate] = useState('');
    const [filterMyTasks, setFilterMyTasks] = useState(false);
    const [sortBy, setSortBy] = useState<'createdAt' | 'priority' | 'dueDate'>('createdAt');
    const [loading, setLoading] = useState(true);

    // Force refresh debug
    useEffect(() => {
        console.log("GroupDetails mounted");
    }, []);

    // 2. Separate Member Fetching (Does not block UI)
    useEffect(() => {
        if (!group || !group.members) return;

        const fetchMembers = async () => {
            const memberPromises = group.members.map(uid => getDoc(doc(db, 'users', uid)));
            const memberSnaps = await Promise.all(memberPromises);
            const memberList = memberSnaps
                .map(snap => {
                    if (snap.exists()) {
                        const data = snap.data() as { email?: string; displayName?: string };
                        return { id: snap.id, email: data.email || 'Unknown', displayName: data.displayName };
                    }
                    // Fallback if user doc missing but ID in group
                    return { id: snap.id, email: 'Unknown User', displayName: 'Unknown' };
                })
                .filter(Boolean) as { id: string; email: string; displayName?: string }[];
            setMembers(memberList);
        };
        fetchMembers();
    }, [group?.members]); // Compatible with lint since we use group.members in deps


    // Fetch Group Info & Tasks
    useEffect(() => {
        if (!groupId || !user) return;

        setTimeout(() => setLoading(true), 0); // Start loading when ID changes

        // 1. Listen to Group Details (Real-time)
        const unsubGroup = onSnapshot(doc(db, 'groups', groupId), (docSnap) => {
            if (docSnap.exists()) {
                const groupData = { id: docSnap.id, ...docSnap.data() } as Group;
                setGroup(groupData);
            } else {
                console.error("Group document does not exist");
                setGroup(null);
            }
            setLoading(false); // IMMEDIATE UI RENDER
        }, (err) => {
            console.error("Error listening to group:", err);
            setLoading(false);
        });

        // 3. Listen to Tasks Subcollection
        const q = query(
            collection(db, 'groups', groupId, 'tasks'),
            orderBy('createdAt', 'desc')
        );

        const unsubscribeTasks = onSnapshot(q, (snapshot) => {
            const taskList: Task[] = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            } as Task));
            setTasks(taskList);
        }, (error) => {
            console.error("Error listening to tasks:", error);
        });

        return () => {
            unsubGroup();
            unsubscribeTasks();
        };
    }, [groupId, user]);

    // --- Task Handlers ---

    const handleAddTask = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newTaskText.trim() || !user) return;

        try {
            await addDoc(collection(db, 'groups', groupId, 'tasks'), {
                text: newTaskText,
                completed: false,
                userId: user.uid, // Creator
                assignedTo: selectedAssignee || user.uid, // Default to creator if not selected
                createdAt: serverTimestamp(),
                categoryId: 'Group',
                priority: newPriority,
                dueDate: newDueDate ? new Date(newDueDate).getTime() : null,
                subtasks: [],
                status: 'todo',
                isArchived: false,
                tags: []
            });
            setNewTaskText('');
            setSelectedAssignee(''); // Reset
            setNewPriority('medium');
            setNewDueDate('');
        } catch (error) {
            console.error("Error adding group task:", error);
            alert("Failed to add task. Please check your connection or permissions.");
        }
    };

    const handleToggleTask = async (taskId: string) => {
        const task = tasks.find(t => t.id === taskId);
        if (!task) return;
        try {
            await updateDoc(doc(db, 'groups', groupId, 'tasks', taskId), {
                completed: !task.completed
            });
        } catch (err) {
            console.error("Error toggling task:", err);
        }
    };

    const handleDeleteTask = async (taskId: string) => {
        if (!window.confirm("Are you sure you want to delete this task?")) return;
        try {
            await deleteDoc(doc(db, 'groups', groupId, 'tasks', taskId));
        } catch (err) {
            console.error("Error deleting task:", err);
        }
    };

    const handleEditTask = async (taskId: string, updates: Partial<Task>) => {
        try {
            await updateDoc(doc(db, 'groups', groupId, 'tasks', taskId), updates);
        } catch (err) {
            console.error("Error editing task:", err);
        }
    };

    const handleAddSubtask = async (taskId: string, text: string) => {
        const newSub = { id: Date.now().toString(), text, completed: false };
        try {
            await updateDoc(doc(db, 'groups', groupId, 'tasks', taskId), {
                subtasks: arrayUnion(newSub)
            });
        } catch (err) {
            console.error("Error adding subtask:", err);
        }
    };

    const handleToggleSubtask = async (taskId: string, subId: string) => {
        const task = tasks.find(t => t.id === taskId);
        if (!task || !task.subtasks) return;

        const updatedSubtasks = task.subtasks.map(s =>
            s.id === subId ? { ...s, completed: !s.completed } : s
        );

        try {
            await updateDoc(doc(db, 'groups', groupId, 'tasks', taskId), {
                subtasks: updatedSubtasks
            });
        } catch (err) {
            console.error("Error toggling subtask:", err);
        }
    };

    const handleDeleteSubtask = async (taskId: string, subId: string) => {
        const task = tasks.find(t => t.id === taskId);
        if (!task || !task.subtasks) return;

        const updatedSubtasks = task.subtasks.filter(s => s.id !== subId);
        try {
            await updateDoc(doc(db, 'groups', groupId, 'tasks', taskId), {
                subtasks: updatedSubtasks
            });
        } catch (err) {
            console.error("Error deleting subtask:", err);
        }
    };

    const handleDuplicateTask = async (taskId: string) => {
        const task = tasks.find(t => t.id === taskId);
        if (!task || !user) return;

        try {
            const { id, ...taskData } = task; // Exclude ID
            await addDoc(collection(db, 'groups', groupId, 'tasks'), {
                ...taskData,
                text: `${task.text} (Copy)`,
                createdAt: serverTimestamp()
            });
        } catch (err) {
            console.error("Error duplicating task:", err);
        }
    };

    const handleArchive = async (taskId: string) => {
        try {
            await updateDoc(doc(db, 'groups', groupId, 'tasks', taskId), {
                isArchived: true
            });
        } catch (err) {
            console.error("Error archiving task:", err);
        }
    };

    const handleUnarchive = async (taskId: string) => {
        try {
            await updateDoc(doc(db, 'groups', groupId, 'tasks', taskId), {
                isArchived: false
            });
        } catch (err) {
            console.error("Error unarchiving task:", err);
        }
    };

    const handleTagClick = (tag: string) => {
        // Simple alert for now as we don't have complex filtering state in this component yet
        // If user wants full feature, we can add filter state.
        alert(`Filtering by tag #${tag} is coming soon!`);
    };


    const handleLeaveGroup = async () => {
        if (!group || !user) return;
        if (!window.confirm(`Are you sure you want to leave ${group.name}?`)) return;

        setLoading(true);
        try {
            await updateDoc(doc(db, 'groups', groupId), {
                members: arrayRemove(user.uid)
            });
            onBack();
        } catch (err) {
            console.error("Error leaving group:", err);
            alert("Failed to leave group.");
            setLoading(false);
        }
    };

    const handleRemoveMember = async (memberId: string, memberName: string) => {
        // Allow removing if you are an admin OR the creator
        // Current logic for removing from array remains same
        if (!group || !user) return;

        if (!window.confirm(`Remove ${memberName} from the group?`)) return;

        try {
            setMembers(prev => prev.filter(m => m.id !== memberId));
            await updateDoc(doc(db, 'groups', groupId), {
                members: arrayRemove(memberId),
                admins: arrayRemove(memberId) // Also remove from admins
            });
        } catch (err) {
            console.error("Error removing member:", err);
            alert("Failed to remove member.");
        }
    };

    const handleToggleAdmin = async (memberId: string) => {
        if (!group) return;
        const currentAdmins = group.admins || [group.createdBy];
        const isAdmin = currentAdmins.includes(memberId);

        try {
            await updateDoc(doc(db, 'groups', groupId), {
                admins: isAdmin ? arrayRemove(memberId) : arrayUnion(memberId)
            });
        } catch (err) {
            console.error("Error toggling admin:", err);
            alert("Failed to update admin status.");
        }
    };

    const handleDeleteGroup = async () => {
        if (!group || !user || group.createdBy !== user.uid) return;

        const confirmName = prompt(`To delete this group, type "${group.name}" below.\nWARNING: This cannot be undone.`);
        if (confirmName !== group.name) return;

        setLoading(true);
        try {
            // 1. Delete all tasks in the group (Client-side cleanup)
            const tasksQuery = query(collection(db, 'groups', groupId, 'tasks'));
            const tasksSnap = await getDocs(tasksQuery);
            const deletePromises = tasksSnap.docs.map(doc => deleteDoc(doc.ref));
            await Promise.all(deletePromises);

            // 2. Delete the group document
            await deleteDoc(doc(db, 'groups', groupId));

            onBack(); // Return to list
        } catch (err) {
            console.error("Error deleting group:", err);
            alert("Failed to delete group. Please try again.");
            setLoading(false);
        }
    };

    const copyCode = () => {
        if (group) {
            navigator.clipboard.writeText(group.inviteCode);
            alert('Invite code copied!');
        }
    };

    if (loading) return <div className="p-8 text-center text-slate-500">Loading group...</div>;
    if (!group) return <div className="p-8 text-center text-red-500">Group not found.</div>;

    const filteredTasks = tasks.filter(t => {
        if (filterMyTasks && user) {
            return t.assignedTo === user.uid;
        }
        return true;
    }).sort((a, b) => {
        if (sortBy === 'priority') {
            const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
            const pA = a.priority ? priorityOrder[a.priority] : 2;
            const pB = b.priority ? priorityOrder[b.priority] : 2;
            return pA - pB;
        } else if (sortBy === 'dueDate') {
            const dA = a.dueDate ? (a.dueDate as number) : Infinity; // No due date = last
            const dB = b.dueDate ? (b.dueDate as number) : Infinity;
            return dA - dB;
        } else {
            // createdAt (desc default)
            const tA = typeof a.createdAt === 'number' ? a.createdAt : (a.createdAt?.seconds || 0);
            const tB = typeof b.createdAt === 'number' ? b.createdAt : (b.createdAt?.seconds || 0);
            return tB - tA;
        }
    });

    // --- Derived State ---
    const pendingTasks = filteredTasks.filter(t => !t.completed);
    const completedTasks = filteredTasks.filter(t => t.completed);
    const isOwner = user?.uid === group.createdBy;

    // RENDER
    if (viewMode === 'members') {
        return (
            <div className="p-4 md:p-8 max-w-5xl mx-auto animate-fade-in">
                <div className="flex items-center gap-4 mb-8">
                    <button
                        onClick={() => setViewMode('details')}
                        className="p-2 -ml-2 hover:bg-slate-100 rounded-full text-slate-500 hover:text-slate-800 transition-colors"
                    >
                        <ArrowRightIcon size={24} className="rotate-180" />
                    </button>
                    <div>
                        <h2 className="text-2xl font-black text-slate-800">Group Members</h2>
                        <p className="text-slate-500 font-medium">{members.length} Participants</p>
                    </div>
                </div>

                <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
                    {members.map(member => {
                        const currentAdmins = group.admins || [group.createdBy];
                        const isAdmin = currentAdmins.includes(member.id);
                        const isCreator = member.id === group.createdBy;
                        const isSelf = member.id === user?.uid;

                        // Can manage if YOU are an admin or the creator
                        const canManage = (currentAdmins.includes(user?.uid || '') || user?.uid === group.createdBy);

                        return (
                            <div key={member.id} className="flex items-center justify-between p-4 border-b border-slate-50 last:border-none hover:bg-slate-50 transition-colors group/row">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-50 to-blue-50 border-2 border-white text-indigo-600 flex items-center justify-center text-lg font-black shadow-sm">
                                        {member.displayName ? member.displayName[0].toUpperCase() : member.email[0].toUpperCase()}
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <p className="font-bold text-slate-800 text-lg">
                                                {isSelf ? "You" : (member.displayName || "Unknown User")}
                                            </p>
                                            {isAdmin && (
                                                <span className="px-2 py-0.5 bg-green-100 text-green-700 rounded-md text-[10px] font-black border border-green-200 uppercase tracking-wide">
                                                    Admin
                                                </span>
                                            )}
                                            {isCreator && (
                                                <span className="px-2 py-0.5 bg-amber-100 text-amber-700 rounded-md text-[10px] font-black border border-amber-200 uppercase tracking-wide">
                                                    Owner
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-slate-400 text-sm font-medium">{member.email}</p>
                                    </div>
                                </div>

                                {/* Actions */}
                                {canManage && !isSelf && (
                                    <div className="flex items-center gap-2 opacity-0 group-hover/row:opacity-100 transition-opacity">
                                        {/* Cannot toggle admin status of the Creator */}
                                        {!isCreator && (
                                            <button
                                                onClick={() => handleToggleAdmin(member.id)}
                                                className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${isAdmin
                                                    ? 'border-slate-200 text-slate-500 hover:bg-slate-100'
                                                    : 'bg-indigo-50 text-indigo-600 border-indigo-100 hover:bg-indigo-100'
                                                    }`}
                                            >
                                                {isAdmin ? 'Dismiss' : 'Make Admin'}
                                            </button>
                                        )}
                                        <button
                                            onClick={() => handleRemoveMember(member.id, member.displayName || member.email)}
                                            className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                            title="Remove from group"
                                        >
                                            <XIcon size={18} />
                                        </button>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>
        );
    }

    return (
        <div className="p-4 md:p-8 max-w-5xl mx-auto animate-fade-in group-details-container">
            {/* Header */}
            <div className="mb-8">
                <div className="flex justify-between items-center mb-4">
                    <button
                        onClick={onBack}
                        className="flex items-center gap-2 text-slate-500 hover:text-slate-800 font-bold transition-colors"
                    >
                        <UndoIcon size={18} /> Back to Groups
                    </button>

                    <div className="flex gap-2">
                        {!isOwner && (
                            <button
                                onClick={handleLeaveGroup}
                                className="flex items-center gap-2 text-slate-400 hover:text-red-500 font-bold text-sm px-3 py-1.5 rounded-lg hover:bg-slate-50 transition-colors"
                            >
                                <LogOutIcon size={16} /> Leave Group
                            </button>
                        )}

                        {isOwner && (
                            <button
                                onClick={handleDeleteGroup}
                                className="flex items-center gap-2 text-red-400 hover:text-red-600 font-bold text-sm px-3 py-1.5 rounded-lg hover:bg-red-50 transition-colors"
                            >
                                <TrashIcon size={16} /> Delete Group
                            </button>
                        )}
                    </div>
                </div>

                <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <div className="w-12 h-12 bg-indigo-100 text-indigo-600 rounded-xl flex items-center justify-center font-black text-xl">
                                {group.name.charAt(0)}
                            </div>
                            <div>
                                <h1 className="text-3xl font-black text-slate-800 tracking-tight leading-none">{group.name}</h1>
                                <p className="text-slate-500 text-sm mt-1 flex items-center gap-1">
                                    <UsersIcon size={14} /> {group.members.length} Members
                                </p>
                            </div>
                        </div>
                        <p className="text-slate-500 ml-1 mb-2">{group.description}</p>

                        <div className="mt-6 border-t border-slate-100 pt-4 flex justify-between items-center">
                            <div className="flex items-center gap-2">
                                <UsersIcon size={16} className="text-slate-400" />
                                <span className="text-sm font-bold text-slate-500">{members.length} Participants</span>
                            </div>
                            <button
                                onClick={() => setViewMode('members')}
                                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-sm transition-colors"
                            >
                                View Members
                            </button>
                        </div>
                    </div>

                    <div className="bg-slate-50 px-4 py-2 rounded-xl border border-slate-100 flex items-center gap-3 cursor-pointer hover:bg-slate-100 transition-colors" onClick={copyCode}>
                        <div>
                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Invite Code</p>
                            <p className="font-mono font-bold text-xl text-slate-700 tracking-widest leading-none">{group.inviteCode}</p>
                        </div>
                        <CopyIcon size={18} className="text-slate-400" />
                    </div>
                </div>
            </div>

            {/* Task Input */}
            <form onSubmit={handleAddTask} className="mb-8 relative group bg-white rounded-2xl shadow-sm border border-slate-100 p-2">
                <div className="flex flex-wrap items-center gap-2">
                    <div className="pl-4 pr-2 text-slate-400">
                        <PlusIcon size={24} />
                    </div>
                    <input
                        type="text"
                        value={newTaskText}
                        onChange={(e) => setNewTaskText(e.target.value)}
                        placeholder="Add a shared task..."
                        className="flex-1 py-4 bg-transparent text-lg font-bold text-slate-800 placeholder:text-slate-400 focus:outline-none min-w-[200px]"
                    />

                    {/* Priority Selector */}
                    <select
                        value={newPriority}
                        onChange={(e) => setNewPriority(e.target.value as 'low' | 'medium' | 'high' | 'critical')}
                        className={`px-3 py-2 rounded-xl text-xs font-bold uppercase tracking-wider focus:outline-none cursor-pointer border ${newPriority === 'high' || newPriority === 'critical' ? 'bg-red-50 text-red-600 border-red-100' :
                            newPriority === 'low' ? 'bg-green-50 text-green-600 border-green-100' : 'bg-slate-50 text-slate-600 border-slate-200'
                            }`}
                    >
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                        <option value="critical">Critical</option>
                    </select>

                    {/* Due Date Input */}
                    <input
                        type="datetime-local"
                        value={newDueDate}
                        onChange={(e) => setNewDueDate(e.target.value)}
                        className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 focus:outline-none cursor-pointer"
                    />

                    {/* Assignee Selector */}
                    <select
                        value={selectedAssignee}
                        onChange={(e) => setSelectedAssignee(e.target.value)}
                        className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 focus:outline-none focus:border-theme-primary cursor-pointer hover:bg-slate-100 transition-colors"
                    >
                        <option value="">Assign to...</option>
                        {members.map(m => (
                            <option key={m.id} value={m.id}>{m.displayName || m.email}</option>
                        ))}
                    </select>

                    <button
                        type="submit"
                        disabled={!newTaskText.trim()}
                        className="bg-slate-900 text-white p-3 rounded-xl hover:bg-black disabled:opacity-50 transition-all duration-300 mr-1"
                    >
                        <ArrowRightIcon size={20} />
                    </button>
                </div>
            </form>

            {/* Filters */}
            <div className="flex flex-wrap items-center justify-end gap-3 mb-4">
                <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as 'createdAt' | 'priority' | 'dueDate')}
                    className="px-3 py-2 bg-white border border-slate-100 rounded-xl text-sm font-bold text-slate-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-theme-primary cursor-pointer hover:bg-slate-50"
                >
                    <option value="createdAt">Newest First</option>
                    <option value="priority">Priority</option>
                    <option value="dueDate">Due Date</option>
                </select>

                <label className="flex items-center gap-2 cursor-pointer bg-white px-4 py-2 rounded-xl border border-slate-100 shadow-sm hover:bg-slate-50 transition-colors">
                    <input
                        type="checkbox"
                        checked={filterMyTasks}
                        onChange={(e) => setFilterMyTasks(e.target.checked)}
                        className="w-4 h-4 rounded border-slate-300 text-theme-primary focus:ring-theme-primary"
                    />
                    <span className="text-sm font-bold text-slate-700">Show Assigned to Me</span>
                </label>
            </div>

            {/* Task Lists */}
            <div className="space-y-8">
                {/* Pending */}
                <div className="space-y-3">
                    <h3 className="text-lg font-bold text-slate-700 flex items-center gap-2">
                        Pending <span className="text-xs bg-slate-200 px-2 py-0.5 rounded-full text-slate-600">{pendingTasks.length}</span>
                    </h3>

                    {pendingTasks.length > 0 ? (
                        <div className="space-y-2">
                            {pendingTasks.map((task, index) => {
                                const assignee = members.find(m => m.id === task.assignedTo);
                                return (
                                    <div key={task.id} className="relative group/item">
                                        <TaskItem
                                            task={task}
                                            index={index}
                                            onToggle={handleToggleTask}
                                            onDelete={handleDeleteTask}
                                            onEdit={handleEditTask}
                                            onAddSubtask={handleAddSubtask}
                                            onToggleSubtask={handleToggleSubtask}
                                            onDeleteSubtask={handleDeleteSubtask}
                                            onDuplicate={handleDuplicateTask}
                                            onArchive={handleArchive}
                                            onUnarchive={handleUnarchive}
                                            onTagClick={handleTagClick}
                                            draggable={false}
                                            groupId={groupId}
                                            currentUser={user || undefined}
                                        />
                                        {/* Overlay Avatar for Assignee */}
                                        {assignee && (
                                            <div className="absolute top-4 right-14 pointer-events-none" title={`Assigned to ${assignee.displayName || assignee.email}`}>
                                                <div className="w-6 h-6 rounded-full bg-theme-primary text-white text-[10px] font-bold flex items-center justify-center border border-white shadow-sm">
                                                    {assignee.displayName ? assignee.displayName[0].toUpperCase() : assignee.email[0].toUpperCase()}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )
                            })}
                        </div>
                    ) : (
                        <div className="text-center py-12 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                            <p className="text-slate-400 font-medium">No pending tasks. Great teamwork!</p>
                        </div>
                    )}
                </div>

                {/* Completed */}
                {completedTasks.length > 0 && (
                    <div className="space-y-3">
                        <h3 className="text-lg font-bold text-slate-400 flex items-center gap-2">
                            Completed <span className="text-xs bg-slate-100 px-2 py-0.5 rounded-full text-slate-400">{completedTasks.length}</span>
                        </h3>
                        <div className="opacity-60 grayscale hover:grayscale-0 hover:opacity-100 transition-all duration-500">
                            {completedTasks.map((task, index) => (
                                <TaskItem
                                    key={task.id}
                                    task={task}
                                    index={index}
                                    onToggle={handleToggleTask}
                                    onDelete={handleDeleteTask}
                                    onEdit={handleEditTask}
                                    onAddSubtask={handleAddSubtask}
                                    onToggleSubtask={handleToggleSubtask}
                                    onDeleteSubtask={handleDeleteSubtask}
                                    onDuplicate={handleDuplicateTask}
                                    onArchive={handleArchive}
                                    onUnarchive={handleUnarchive}
                                    onTagClick={handleTagClick}
                                    draggable={false}
                                    groupId={groupId}
                                    currentUser={user || undefined}
                                />
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default GroupDetails;
