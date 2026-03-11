import React, { useState, useEffect } from 'react';
import { UserData, Task } from '../../types';
import { db } from '../../utils/firebase';
import { collection, query, where, getDocs, orderBy, limit, deleteDoc, doc } from 'firebase/firestore';
import { ChevronLeftIcon, ActivityIcon, TrashIcon } from '../Icons';

interface ActivityLog {
    id: string;
    type: string;
    description: string;
    timestamp: any;
    metadata?: any;
}

interface AdminUserDetailsProps {
    user: UserData;
    onBack: () => void;
}

const AdminUserDetails: React.FC<AdminUserDetailsProps> = ({ user, onBack }) => {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [activities, setActivities] = useState<ActivityLog[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'tasks' | 'activity'>('tasks');

    useEffect(() => {
        const fetchUserData = async () => {
            setLoading(true);
            try {
                // Fetch Tasks
                const qTasks = query(collection(db, 'tasks'), where('userId', '==', user.id), orderBy('createdAt', 'desc'));
                const taskSnap = await getDocs(qTasks);
                setTasks(taskSnap.docs.map(d => ({ id: d.id, ...d.data() } as Task)));

                // Fetch Activities
                const qActivities = query(
                    collection(db, 'user_activities'),
                    where('userId', '==', user.id),
                    orderBy('timestamp', 'desc'),
                    limit(50)
                );
                const activitySnap = await getDocs(qActivities);
                setActivities(activitySnap.docs.map(d => ({ id: d.id, ...d.data() } as ActivityLog)));

            } catch (error) {
                console.error("Error fetching user details:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchUserData();
    }, [user.id]);

    const formatDate = (timestamp: any) => {
        if (!timestamp) return 'N/A';
        const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
        return date.toLocaleString();
    };

    const handleDeleteTask = async (taskId: string) => {
        if (!confirm("Delete this task?")) return;
        try {
            await deleteDoc(doc(db, 'tasks', taskId));
            setTasks(prev => prev.filter(t => t.id !== taskId));
        } catch (error) {
            console.error("Error deleting task:", error);
        }
    };

    return (
        <div className="animate-fade-in space-y-6">
            {/* Header */}
            <div className="flex items-center gap-4 mb-6">
                <button
                    onClick={onBack}
                    className="p-2 bg-white hover:bg-slate-100 rounded-xl border border-slate-200 transition-colors"
                >
                    <ChevronLeftIcon size={20} className="text-slate-600" />
                </button>
                <div>
                    <h2 className="text-2xl font-black text-slate-800">{user.displayName || 'Anonymous'}</h2>
                    <p className="text-slate-500 text-sm">{user.email} • {user.role?.toUpperCase()}</p>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                    <h3 className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-2">Total Tasks</h3>
                    <p className="text-3xl font-black text-slate-800">{tasks.length}</p>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                    <h3 className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-2">Completion Rate</h3>
                    <p className="text-3xl font-black text-emerald-600">
                        {tasks.length > 0 ? Math.round((tasks.filter(t => t.completed).length / tasks.length) * 100) : 0}%
                    </p>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                    <h3 className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-2">Recent Activity</h3>
                    <p className="text-lg font-bold text-slate-700">
                        {activities.length > 0 ? formatDate(activities[0].timestamp) : 'No activity'}
                    </p>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-4 border-b border-slate-200">
                <button
                    onClick={() => setActiveTab('tasks')}
                    className={`pb-3 px-2 text-sm font-bold transition-colors border-b-2 ${activeTab === 'tasks' ? 'border-orange-500 text-orange-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                >
                    Tasks ({tasks.length})
                </button>
                <button
                    onClick={() => setActiveTab('activity')}
                    className={`pb-3 px-2 text-sm font-bold transition-colors border-b-2 ${activeTab === 'activity' ? 'border-orange-500 text-orange-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                >
                    Activity Log ({activities.length})
                </button>
            </div>

            {/* Content */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden min-h-[400px]">
                {loading ? (
                    <div className="flex items-center justify-center h-full p-12">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
                    </div>
                ) : activeTab === 'tasks' ? (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-slate-50 text-xs font-bold text-slate-500 uppercase tracking-wider">
                                <tr>
                                    <th className="p-4">Task</th>
                                    <th className="p-4">Status</th>
                                    <th className="p-4">Created</th>
                                    <th className="p-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {tasks.length === 0 ? (
                                    <tr><td colSpan={4} className="p-8 text-center text-slate-400">No tasks found.</td></tr>
                                ) : (
                                    tasks.map(task => (
                                        <tr key={task.id} className="hover:bg-slate-50/50">
                                            <td className="p-4 font-medium text-slate-700 max-w-xs truncate">{task.text}</td>
                                            <td className="p-4">
                                                <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase ${task.completed ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-500'}`}>
                                                    {task.completed ? 'Done' : 'Pending'}
                                                </span>
                                            </td>
                                            <td className="p-4 text-xs text-slate-500">{formatDate(task.createdAt)}</td>
                                            <td className="p-4 text-right">
                                                <button onClick={() => handleDeleteTask(task.id)} className="text-slate-400 hover:text-red-500 transition-colors">
                                                    <TrashIcon size={16} />
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="p-4 space-y-4">
                        {activities.length === 0 ? (
                            <div className="text-center text-slate-400 py-12">No recent activity logged.</div>
                        ) : (
                            activities.map(log => (
                                <div key={log.id} className="flex gap-4 p-3 hover:bg-slate-50 rounded-xl transition-colors border border-transparent hover:border-slate-100">
                                    <div className={`mt-1 p-2 rounded-lg h-fit ${log.type === 'LOGIN' ? 'bg-blue-100 text-blue-600' :
                                        log.type === 'TASK_COMPLETE' ? 'bg-emerald-100 text-emerald-600' :
                                            log.type === 'TASK_CREATE' ? 'bg-amber-100 text-amber-600' :
                                                log.type === 'CHALLENGE_PROGRESS' ? 'bg-purple-100 text-purple-600' :
                                                    'bg-slate-100 text-slate-500'
                                        }`}>
                                        <ActivityIcon size={16} />
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className="text-xs font-black bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">{log.type}</span>
                                            <span className="text-xs text-slate-400">{formatDate(log.timestamp)}</span>
                                        </div>
                                        <p className="text-sm text-slate-700 font-medium">{log.description}</p>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminUserDetails;
