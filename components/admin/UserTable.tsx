import React, { useState, useMemo } from 'react';
import {
    ShieldIcon, StarIcon, SearchIcon, TrashIcon,
    UploadIcon, FilterIcon, ChevronLeftIcon, ChevronRightIcon,
    CheckIcon
} from '../Icons';
import { UserData } from '../../types';

interface UserTableProps {
    users: UserData[];
    loading: boolean;
    updateUserRole: (userId: string, newRole: 'free' | 'pro' | 'admin') => Promise<void>;
    deleteUser: (userId: string, userName: string) => Promise<void>;
    onViewUser?: (user: UserData) => void;
    // Lifted State Props (Optional for simple views)
    searchTerm?: string;
    setSearchTerm?: (term: string) => void;
    roleFilter?: 'all' | 'free' | 'pro' | 'admin';
    setRoleFilter?: (role: 'all' | 'free' | 'pro' | 'admin') => void;
    sortFilter?: 'newest' | 'oldest' | 'most-completed' | 'least-completed';
    setSortFilter?: (sort: 'newest' | 'oldest' | 'most-completed' | 'least-completed') => void;
    currentPage?: number;
    setCurrentPage?: (page: React.SetStateAction<number>) => void;
}

const UserTable: React.FC<UserTableProps> = ({
    users, loading, updateUserRole, deleteUser, onViewUser,
    searchTerm = '', setSearchTerm,
    roleFilter = 'all', setRoleFilter,
    sortFilter = 'newest', setSortFilter,
    currentPage = 1, setCurrentPage
}) => {
    const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
    const itemsPerPage = 20;

    const showToolbar = setSearchTerm && setRoleFilter && setSortFilter;

    const filteredUsers = useMemo(() => {
        const result = users.filter(u => {
            if (searchTerm === '') return roleFilter === 'all' || u.role === roleFilter || (!u.role && roleFilter === 'free');

            const term = (searchTerm || '').toLowerCase();
            const matchesSearch =
                (u.email || '').toLowerCase().includes(term) ||
                (u.displayName || '').toLowerCase().includes(term);

            const matchesRole = roleFilter === 'all' || u.role === roleFilter || (!u.role && roleFilter === 'free');
            return matchesSearch && matchesRole;
        });

        // Sorting Logic
        result.sort((a, b) => {
            switch (sortFilter) {
                case 'most-completed':
                    return (b.completedTaskCount || 0) - (a.completedTaskCount || 0);
                case 'least-completed':
                    return (a.completedTaskCount || 0) - (b.completedTaskCount || 0);
                case 'oldest': {
                    const dateA = (a.createdAt as any)?.toDate ? (a.createdAt as any).toDate() : new Date((a.createdAt as any) || 0);
                    const dateB = (b.createdAt as any)?.toDate ? (b.createdAt as any).toDate() : new Date((b.createdAt as any) || 0);
                    return dateA.getTime() - dateB.getTime();
                }
                case 'newest':
                default: {
                    const dateC = (a.createdAt as any)?.toDate ? (a.createdAt as any).toDate() : new Date((a.createdAt as any) || 0);
                    const dateD = (b.createdAt as any)?.toDate ? (b.createdAt as any).toDate() : new Date((b.createdAt as any) || 0);
                    return dateD.getTime() - dateC.getTime();
                }
            }
        });

        return result;

    }, [users, searchTerm, roleFilter, sortFilter]);

    // Derived state for pagination, make sure current page is valid
    const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);

    // Reset to page 1 if current page is out of bounds (handled in parent or effect, but safe check here)
    const safeCurrentPage = Math.min(Math.max(1, currentPage), Math.max(1, totalPages));
    if (setCurrentPage && currentPage !== safeCurrentPage && totalPages > 0) {
        setCurrentPage(safeCurrentPage);
    }

    const paginatedUsers = filteredUsers.slice((safeCurrentPage - 1) * itemsPerPage, safeCurrentPage * itemsPerPage);

    const toggleSelectAll = () => {
        if (selectedUsers.length === paginatedUsers.length) {
            setSelectedUsers([]);
        } else {
            setSelectedUsers(paginatedUsers.map(u => u.id));
        }
    };

    const toggleSelectUser = (id: string) => {
        if (selectedUsers.includes(id)) {
            setSelectedUsers(prev => prev.filter(uid => uid !== id));
        } else {
            setSelectedUsers(prev => [...prev, id]);
        }
    };

    const handleBulkDelete = async () => {
        if (!confirm(`Delete ${selectedUsers.length} users? This is irreversible.`)) return;
        for (const id of selectedUsers) {
            await deleteUser(id, 'Bulk User');
        }
        setSelectedUsers([]);
    };

    const formatDate = (timestamp: any) => {
        if (!timestamp) return 'N/A';
        const date = (timestamp as any).toDate ? (timestamp as any).toDate() : new Date(timestamp);
        return date.toLocaleDateString();
    };

    const exportCSV = () => {
        const headers = ["ID", "Name", "Email", "Role", "Joined", "Total Tasks", "Completed Tasks"];
        const rows = users.map(u => [
            u.id,
            u.displayName || "N/A",
            u.email || "N/A",
            u.role || "free",
            formatDate(u.createdAt),
            u.taskCount || 0,
            u.completedTaskCount || 0
        ]);

        const csvContent = "data:text/csv;charset=utf-8,"
            + headers.join(",") + "\n"
            + rows.map(e => e.join(",")).join("\n");

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", "users_export.csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="bg-white border border-orange-100 rounded-3xl overflow-hidden backdrop-blur-xl animate-fade-in flex flex-col h-full shadow-sm">
            {/* Toolbar */}
            {showToolbar && (
                <div className="p-4 border-b border-orange-100 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                            Users
                            <span className="text-xs bg-orange-100 text-orange-600 px-2 py-0.5 rounded-full font-bold">{users.length}</span>
                        </h2>

                        {selectedUsers.length > 0 && (
                            <div className="flex items-center gap-2 animate-fade-in-up">
                                <span className="text-xs font-bold text-orange-600">{selectedUsers.length} selected</span>
                                <button onClick={handleBulkDelete} className="px-2 py-1 bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold rounded-lg transition-colors border border-red-200">
                                    Delete Selected
                                </button>
                            </div>
                        )}
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        {/* Sort Filter */}
                        <div className="relative group">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <FilterIcon size={14} className="text-slate-500" />
                            </div>
                            <select
                                value={sortFilter}
                                onChange={(e) => setSortFilter?.(e.target.value as any)}
                                className="bg-white border border-orange-200 rounded-xl pl-9 pr-8 py-2 text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-orange-500/50 appearance-none cursor-pointer hover:bg-orange-50 transition-colors"
                            >
                                <option value="newest">Newest First</option>
                                <option value="oldest">Oldest First</option>
                                <option value="most-completed">Most Completed</option>
                                <option value="least-completed">Least Completed</option>
                            </select>
                        </div>

                        {/* Role Filter */}
                        <div className="relative group">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <FilterIcon size={14} className="text-slate-500" />
                            </div>
                            <select
                                value={roleFilter}
                                onChange={(e) => setRoleFilter?.(e.target.value as any)}
                                className="bg-white border border-orange-200 rounded-xl pl-9 pr-8 py-2 text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-orange-500/50 appearance-none cursor-pointer hover:bg-orange-50 transition-colors"
                            >
                                <option value="all">All Roles</option>
                                <option value="free">Free Users</option>
                                <option value="pro">Pro Users</option>
                                <option value="admin">Admins</option>
                            </select>
                        </div>

                        {/* Search */}
                        <div className="relative">
                            <SearchIcon size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                            <input
                                type="text"
                                placeholder="Search..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm?.(e.target.value)}
                                className="bg-white border border-orange-200 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-orange-500/50 w-32 lg:w-40"
                            />
                        </div>

                        <button
                            onClick={exportCSV}
                            className="p-2 bg-white hover:bg-orange-50 text-slate-700 rounded-xl border border-orange-200 transition-colors"
                            title="Export CSV"
                        >
                            <UploadIcon size={16} className="rotate-180" />
                        </button>
                    </div>
                </div>
            )}

            {/* Table */}
            <div className="overflow-x-auto flex-1">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-orange-50/50 text-[10px] font-black text-slate-600 uppercase tracking-widest">
                            <th className="p-4 w-10">
                                <button onClick={toggleSelectAll} className={`w-4 h-4 rounded border flex items-center justify-center transition-all ${selectedUsers.length === paginatedUsers.length && paginatedUsers.length > 0 ? 'bg-orange-500 border-orange-500' : 'border-slate-300 hover:border-orange-400'}`}>
                                    {selectedUsers.length === paginatedUsers.length && paginatedUsers.length > 0 && <CheckIcon size={10} className="text-white" />}
                                </button>
                            </th>
                            <th className="p-4 border-b border-orange-100">User</th>
                            <th className="p-4 border-b border-orange-100">Joined</th>
                            <th className="p-4 border-b border-orange-100 text-center">Activity</th>
                            <th className="p-4 border-b border-orange-100">Role</th>
                            <th className="p-4 border-b border-orange-100 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-orange-100">
                        {loading ? (
                            <tr><td colSpan={6} className="p-8 text-center text-slate-500 text-sm">Loading user data...</td></tr>
                        ) : paginatedUsers.length === 0 ? (
                            <tr><td colSpan={6} className="p-8 text-center text-slate-500 text-sm">No users found matching filters.</td></tr>
                        ) : (
                            paginatedUsers.map(u => (
                                <tr
                                    key={u.id}
                                    onClick={() => onViewUser && onViewUser(u)}
                                    className={`group hover:bg-orange-50/50 transition-colors cursor-pointer ${selectedUsers.includes(u.id) ? 'bg-orange-50' : ''}`}
                                >
                                    <td className="p-4" onClick={(e) => e.stopPropagation()}>
                                        <button onClick={() => toggleSelectUser(u.id)} className={`w-4 h-4 rounded border flex items-center justify-center transition-all ${selectedUsers.includes(u.id) ? 'bg-orange-500 border-orange-500' : 'border-slate-300 hover:border-orange-400'}`}>
                                            {selectedUsers.includes(u.id) && <CheckIcon size={10} className="text-white" />}
                                        </button>
                                    </td>
                                    <td className="p-4">
                                        <div className="flex items-center gap-3">
                                            {u.photoURL ? (
                                                <img
                                                    src={u.photoURL}
                                                    alt={u.displayName || "User"}
                                                    className="w-8 h-8 rounded-full border border-slate-700 object-cover shadow-lg"
                                                />
                                            ) : (
                                                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white shadow-lg ${u.role === 'admin' ? 'bg-gradient-to-br from-orange-500 to-orange-600' : 'bg-gradient-to-br from-slate-400 to-slate-500'}`}>
                                                    {u.displayName?.charAt(0).toUpperCase() || u.email?.charAt(0).toUpperCase()}
                                                </div>
                                            )}
                                            <div>
                                                <div className="text-sm font-bold text-slate-900">{u.displayName || 'Anonymous User'}</div>
                                                <div className="text-[10px] text-slate-500">{u.email}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="p-4 text-slate-400 text-xs font-mono">
                                        {formatDate(u.createdAt)}
                                    </td>
                                    <td className="p-4 text-center">
                                        <div className="flex flex-col items-center gap-1">
                                            <div className="inline-flex items-center gap-1.5 px-2 py-1 bg-orange-50 rounded-lg border border-orange-200">
                                                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                                                <span className="text-xs font-bold text-slate-700">{u.taskCount} Total</span>
                                            </div>
                                            {u.completedTaskCount !== undefined && (
                                                <span className="text-[9px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-100 mt-1">
                                                    {u.completedTaskCount} Completed
                                                </span>
                                            )}
                                        </div>
                                    </td>
                                    <td className="p-4">
                                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black border uppercase tracking-wide ${u.role === 'admin'
                                            ? 'bg-orange-50 text-orange-600 border-orange-200'
                                            : u.role === 'pro'
                                                ? 'bg-amber-50 text-amber-600 border-amber-200'
                                                : 'bg-slate-100 text-slate-600 border-slate-200'
                                            }`}>
                                            {u.role === 'admin' && <ShieldIcon size={10} />}
                                            {u.role === 'pro' && <StarIcon size={10} />}
                                            {u.role || 'FREE'}
                                        </span>
                                    </td>
                                    <td className="p-4 text-right" onClick={(e) => e.stopPropagation()}>
                                        <div className="flex items-center justify-end gap-1">
                                            <button
                                                onClick={() => onViewUser && onViewUser(u)}
                                                className="px-3 py-1.5 text-xs font-bold text-orange-600 bg-orange-50 hover:bg-orange-100 rounded-lg transition-colors mr-2"
                                            >
                                                View
                                            </button>
                                            <select
                                                value={u.role || 'free'}
                                                onChange={(e) => updateUserRole(u.id, e.target.value as any)}
                                                className="bg-white border border-orange-200 text-[10px] font-bold text-slate-700 rounded-lg px-2 py-1 focus:outline-none focus:ring-1 focus:ring-orange-500 cursor-pointer mr-2"
                                            >
                                                <option value="free">Free</option>
                                                <option value="pro">Pro</option>
                                                <option value="admin">Admin</option>
                                            </select>

                                            <button
                                                onClick={() => deleteUser(u.id, u.displayName || u.email || 'User')}
                                                className="p-1.5 text-slate-500 hover:text-white hover:bg-red-500 rounded-lg transition-colors"
                                                title="Delete User"
                                            >
                                                <TrashIcon size={14} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Pagination */}
            {setCurrentPage && totalPages > 1 && (
                <div className="p-4 border-t border-orange-100 flex justify-between items-center bg-orange-50/30">
                    <p className="text-xs text-slate-600 font-medium">
                        Page <span className="text-orange-600 font-bold">{safeCurrentPage}</span> of {totalPages}
                    </p>
                    <div className="flex gap-2">
                        <button
                            disabled={safeCurrentPage === 1}
                            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                            className="p-1.5 rounded-lg bg-white border border-orange-200 text-slate-600 hover:text-orange-600 hover:bg-orange-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            <ChevronLeftIcon size={16} />
                        </button>
                        <button
                            disabled={safeCurrentPage === totalPages}
                            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                            className="p-1.5 rounded-lg bg-white border border-orange-200 text-slate-600 hover:text-orange-600 hover:bg-orange-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            <ChevronRightIcon size={16} />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default UserTable;
