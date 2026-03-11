import React, { useState, useEffect } from 'react';
import { db } from '../utils/firebase';
import { collection, updateDoc, deleteDoc, doc, onSnapshot } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import { ShieldIcon } from './Icons';

// Sub-components
import AdminSidebar from './admin/AdminSidebar';
import AdminStats from './admin/AdminStats';
import UserTable from './admin/UserTable';
import AdminUserDetails from './admin/AdminUserDetails';
import { UserData, Task } from '../types';
import Analytics from './admin/Analytics';
import ContentControl from './admin/ContentControl';
import SupportInbox from './admin/SupportInbox';
import SecurityLogs from './admin/SecurityLogs';

import SystemHealth from './admin/SystemHealth';
import ActivityManager from './admin/ActivityManager';
import StudentChart from './StudentChart';

interface AdminDashboardProps {
    onExit: () => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ onExit }) => {
    const { userRole } = useAuth();

    // UI State
    const [currentView, setCurrentView] = useState('overview'); // overview, users, analytics, etc.
    const [selectedUser, setSelectedUser] = useState<UserData | null>(null);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    // Data State
    const [users, setUsers] = useState<UserData[]>([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({ totalUsers: 0, totalTasks: 0 });

    useEffect(() => {
        if (userRole !== 'admin') return;

        // setLoading(true); // Removed to prevent synchronous state update warning

        const qUsers = collection(db, 'users');
        const qTasks = collection(db, 'tasks');

        let localUsers: UserData[] = [];
        let localTasks: Task[] = [];

        // Helper to merge data and update state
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
            localUsers = snap.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            } as UserData));
            updateState();
        }, (error) => {
            console.error("Error listening to users:", error);
            setLoading(false);
        });

        const unsubTasks = onSnapshot(qTasks, (snap) => {
            localTasks = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Task));
            updateState();
        }, (error) => {
            console.error("Error listening to tasks:", error);
        });

        return () => {
            unsubUsers();
            unsubTasks();
        };
    }, [userRole]);

    const updateUserRole = async (userId: string, newRole: 'free' | 'pro' | 'admin') => {
        try {
            await updateDoc(doc(db, 'users', userId), { role: newRole });
            setUsers(prev => prev.map(u => u.id === userId ? { ...u, role: newRole } : u));
        } catch (error) {
            console.error("Error updating user role:", error);
            alert("Failed to update role.");
        }
    };

    const deleteUser = async (userId: string, userName: string) => {
        if (!confirm(`Are you sure you want to PERMANENTLY DELETE user "${userName}"?\n\nThis cannot be undone.`)) return;

        try {
            await deleteDoc(doc(db, 'users', userId));
            setUsers(prev => prev.filter(u => u.id !== userId));
            setStats(prev => ({ ...prev, totalUsers: prev.totalUsers - 1 }));
            alert("User deleted.");
        } catch (error) {
            console.error("Error deleting user:", error);
            alert("Failed to delete user. Check console.");
        }
    };

    if (userRole !== 'admin') {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-6">
                <ShieldIcon size={64} className="text-slate-700 mb-4" />
                <h2 className="text-2xl font-bold text-slate-400">Access Denied</h2>
                <p className="text-slate-500">You do not have permission to view this area.</p>
            </div>
        );
    }

    return (
        <div className="flex min-h-screen bg-gradient-to-br from-orange-50 via-white to-amber-50">
            <AdminSidebar
                currentView={currentView}
                setCurrentView={setCurrentView}
                isOpen={isSidebarOpen}
                setIsOpen={setIsSidebarOpen}
                onExit={onExit}
            />

            <div className="flex-1 p-4 md:p-8 animate-fade-in w-full max-w-[100vw] overflow-y-auto h-screen custom-scrollbar relative">

                {/* Top Bar (Breadcrumbs & Status) */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 sticky top-0 z-20 bg-white/80 backdrop-blur-md pt-2 pb-4 -mx-4 px-4 md:-mx-8 md:px-8 border-b border-orange-100 rounded-xl">
                    <div className="flex items-center gap-2 text-sm font-medium text-slate-500">
                        <span className="hover:text-orange-600 cursor-pointer transition-colors" onClick={() => setCurrentView('overview')}>Admin</span>
                        <span>/</span>
                        <span className="text-orange-500 capitalize font-bold">{currentView}</span>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-emerald-50 border border-emerald-200 rounded-full">
                            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_8px_#10b981]"></div>
                            <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider">System Normal</span>
                        </div>
                        {/* Mobile Toggle Placeholder (Handled in Sidebar) */}
                        <div className="md:hidden w-8"></div>
                    </div>
                </div>

                {/* Page Header & Greeting */}
                <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-6 mb-8">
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
                        <button onClick={() => setCurrentView('users')} className="px-4 py-2 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white text-sm font-bold rounded-xl transition-all shadow-lg shadow-orange-500/20 hover:shadow-orange-500/40">
                            + Add User
                        </button>
                        <button onClick={() => setCurrentView('content')} className="px-4 py-2 bg-white hover:bg-orange-50 text-slate-700 text-sm font-bold rounded-xl transition-all border border-orange-200">
                            New Post
                        </button>
                    </div>
                </div>

                {/* Content Area */}
                <div className="max-w-7xl mx-auto">

                    {currentView === 'health' && <SystemHealth />}

                    {currentView === 'overview' && (
                        <>
                            <AdminStats stats={stats} />

                            {/* Quick Overview Table (Limit 5) */}
                            <div className="mb-8">
                                <h3 className="text-lg font-bold text-slate-700 mb-4">Recent Registrations</h3>
                                <UserTable
                                    users={users.slice(0, 5)}
                                    loading={loading}
                                    updateUserRole={updateUserRole}
                                    deleteUser={deleteUser}
                                    onViewUser={(user) => {
                                        setSelectedUser(user);
                                        setCurrentView('users');
                                    }}
                                />
                                <button
                                    onClick={() => setCurrentView('users')}
                                    className="mt-4 text-orange-600 text-sm font-bold hover:text-orange-700"
                                >
                                    View All Users →
                                </button>
                            </div>
                        </>
                    )}

                    {currentView === 'users' && !selectedUser && (
                        <UserTable
                            users={users}
                            loading={loading}
                            updateUserRole={updateUserRole}
                            deleteUser={deleteUser}
                            onViewUser={(user) => setSelectedUser(user)}
                        />
                    )}

                    {currentView === 'users' && selectedUser && (
                        <AdminUserDetails
                            user={selectedUser}
                            onBack={() => setSelectedUser(null)}
                        />
                    )}

                    {currentView === 'activities' && <ActivityManager />}

                    {currentView === 'analytics' && (
                        <Analytics users={users} metrics={{ totalTasks: stats.totalTasks }} />
                    )}

                    {currentView === 'studentChart' && <StudentChart />}

                    {currentView === 'content' && <ContentControl />}

                    {currentView === 'support' && <SupportInbox />}

                    {currentView === 'security' && <SecurityLogs />}


                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
