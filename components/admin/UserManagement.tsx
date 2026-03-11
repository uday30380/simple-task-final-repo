import React, { useState, useEffect } from 'react';
import { db } from '../../utils/firebase';
import { collection, onSnapshot, updateDoc, deleteDoc, doc } from 'firebase/firestore';
import UserTable from './UserTable';
import AdminUserDetails from './AdminUserDetails';
import { UserData, Task } from '../../types';

const UserManagement: React.FC = () => {
    const [users, setUsers] = useState<UserData[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedUser, setSelectedUser] = useState<UserData | null>(null);

    // Lifted State for Persistence
    const [searchTerm, setSearchTerm] = useState('');
    const [roleFilter, setRoleFilter] = useState<'all' | 'free' | 'pro' | 'admin'>('all');
    const [sortFilter, setSortFilter] = useState<'newest' | 'oldest' | 'most-completed' | 'least-completed'>('newest');
    const [currentPage, setCurrentPage] = useState(1);

    useEffect(() => {
        const qUsers = collection(db, 'users');
        const qTasks = collection(db, 'tasks');

        let localUsers: UserData[] = [];
        let localTasks: Task[] = [];

        const updateState = () => {
            const taskCounts: Record<string, number> = {};
            const completedTaskCounts: Record<string, number> = {};

            localTasks.forEach(t => {
                if (t.userId) {
                    taskCounts[t.userId] = (taskCounts[t.userId] || 0) + 1;
                    if (t.completed) {
                        completedTaskCounts[t.userId] = (completedTaskCounts[t.userId] || 0) + 1;
                    }
                }
            });

            const usersData = localUsers.map(u => ({
                ...u,
                taskCount: taskCounts[u.id] || 0,
                completedTaskCount: completedTaskCounts[u.id] || 0
            }));

            setUsers(usersData);
            setLoading(false);
        };

        const unsubUsers = onSnapshot(qUsers, (snap) => {
            localUsers = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as UserData));
            updateState();
        }, (error) => console.error("Error fetching users:", error));

        const unsubTasks = onSnapshot(qTasks, (snap) => {
            localTasks = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Task));
            updateState();
        }, (error) => console.error("Error fetching tasks:", error));

        return () => {
            unsubUsers();
            unsubTasks();
        };
    }, []);

    const updateUserRole = async (userId: string, newRole: 'free' | 'pro' | 'admin') => {
        try {
            await updateDoc(doc(db, 'users', userId), { role: newRole });
            // State updates automatically via snapshot listener
        } catch (error) {
            console.error("Error updating user role:", error);
            alert("Failed to update role.");
        }
    };

    const deleteUser = async (userId: string, userName: string) => {
        if (!confirm(`Are you sure you want to PERMANENTLY DELETE user "${userName}"?\n\nThis cannot be undone.`)) return;

        try {
            await deleteDoc(doc(db, 'users', userId));
            alert("User deleted.");
        } catch (error) {
            console.error("Error deleting user:", error);
            alert("Failed to delete user. Check console.");
        }
    };

    if (selectedUser) {
        return (
            <AdminUserDetails
                user={selectedUser}
                onBack={() => setSelectedUser(null)}
            />
        );
    }

    return (
        <div className="animate-fade-in">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800">User Management</h2>
                    <p className="text-slate-500">Manage user accounts, roles, and permissions.</p>
                </div>
                <div className="bg-emerald-50 text-emerald-600 px-4 py-2 rounded-xl text-sm font-bold border border-emerald-100 shadow-sm">
                    {users.length} Total Users
                </div>
            </div>

            <UserTable
                users={users}
                loading={loading}
                updateUserRole={updateUserRole}
                deleteUser={deleteUser}
                onViewUser={(user) => setSelectedUser(user)}

                // Passed State Props
                searchTerm={searchTerm}
                setSearchTerm={setSearchTerm}
                roleFilter={roleFilter}
                setRoleFilter={setRoleFilter}
                sortFilter={sortFilter}
                setSortFilter={setSortFilter}
                currentPage={currentPage}
                setCurrentPage={setCurrentPage}
            />
        </div>
    );
};

export default UserManagement;
