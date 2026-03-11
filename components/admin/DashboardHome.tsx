import React, { useState, useEffect } from 'react';
import { db } from '../../utils/firebase';
import { collection, onSnapshot } from 'firebase/firestore';
import AdminStats from './AdminStats';
import UserTable from './UserTable';
import { UserData, Task } from '../../types';
import { useNavigate } from 'react-router-dom';

const DashboardHome: React.FC = () => {
    const navigate = useNavigate();
    const [stats, setStats] = useState({ totalUsers: 0, totalTasks: 0 });
    const [users, setUsers] = useState<UserData[]>([]);
    const [loading, setLoading] = useState(true);

    // This fetching logic should ideally be in a context, but for now duplicate is okay for separation
    useEffect(() => {
        const qUsers = collection(db, 'users');
        const qTasks = collection(db, 'tasks');

        let localUsers: UserData[] = [];
        let localTasks: Task[] = [];

        const updateState = () => {
            const taskCounts: Record<string, number> = {};
            localTasks.forEach(t => {
                if (t.userId) {
                    taskCounts[t.userId] = (taskCounts[t.userId] || 0) + 1;
                }
            });

            const usersData = localUsers.map(u => ({
                ...u,
                taskCount: taskCounts[u.id] || 0
            }));

            setUsers(usersData);
            setStats({
                totalUsers: localUsers.length,
                totalTasks: localTasks.length
            });
            setLoading(false);
        };

        const unsubUsers = onSnapshot(qUsers, (snap) => {
            localUsers = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as UserData));
            updateState();
        });

        const unsubTasks = onSnapshot(qTasks, (snap) => {
            localTasks = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Task));
            updateState();
        });

        return () => {
            unsubUsers();
            unsubTasks();
        };
    }, []);

    // Handlers (passed to UserTable, though we only view here)
    const updateUserRole = async () => { }; // No-op in dashboard
    const deleteUser = async () => { }; // No-op in dashboard

    return (
        <div className="space-y-8 animate-fade-in">
            <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-6">
                <div>
                    <h1 className="text-4xl font-black text-slate-900 tracking-tight mb-2">
                        Good {new Date().getHours() < 12 ? 'Morning' : new Date().getHours() < 18 ? 'Afternoon' : 'Evening'}, Admin.
                    </h1>
                    <p className="text-slate-600 text-lg">
                        Here's what's happening with your platform today.
                    </p>
                </div>

                {/* Quick Actions Widget */}
                <div className="flex items-center gap-3 bg-white p-2 rounded-2xl border border-orange-200 backdrop-blur-sm shadow-sm">
                    <button onClick={() => navigate('/admin/users')} className="px-4 py-2 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white text-sm font-bold rounded-xl transition-all shadow-lg shadow-orange-500/20 hover:shadow-orange-500/40">
                        + Add User
                    </button>
                    <button onClick={() => navigate('/admin/content')} className="px-4 py-2 bg-white hover:bg-orange-50 text-slate-700 text-sm font-bold rounded-xl transition-all border border-orange-200">
                        New Post
                    </button>
                </div>
            </div>

            <AdminStats stats={stats} />

            <div className="mb-8">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-bold text-slate-700">Recent Registrations</h3>
                    <button
                        onClick={() => navigate('/admin/users')}
                        className="text-orange-600 text-sm font-bold hover:text-orange-700"
                    >
                        View All →
                    </button>
                </div>

                <UserTable
                    users={users.slice(0, 5)}
                    loading={loading}
                    updateUserRole={updateUserRole}
                    deleteUser={deleteUser}
                    onViewUser={(user) => navigate(`/admin/users?id=${user.id}`)}
                />
            </div>
        </div>
    );
};

export default DashboardHome;
