import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { db } from '../utils/firebase';
import { collection, addDoc, query, where, onSnapshot, updateDoc, doc, arrayUnion, serverTimestamp, getDocs } from 'firebase/firestore';
import { Group } from '../types';
import { PlusIcon, UsersIcon, ArrowRightIcon, CopyIcon, UndoIcon } from './Icons';

import GroupDetails from './GroupDetails';

interface ConnectProps {
    onNavigate: (view: any, params?: any) => void;
    groupId?: string;
}

const Connect: React.FC<ConnectProps> = ({ onNavigate, groupId }) => {
    const { user } = useAuth();
    const [groups, setGroups] = useState<Group[]>([]);
    const [viewMode, setViewMode] = useState<'list' | 'create' | 'join'>('list');

    // Form States
    const [newGroupName, setNewGroupName] = useState('');
    const [newGroupDesc, setNewGroupDesc] = useState('');
    const [joinCode, setJoinCode] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    // Initial Group ID check - moved to effect/render to respect hooks rules
    // but here we just conditionally return in render if hooks are all called.

    useEffect(() => {
        if (!user) return;
        // Query groups where user is a member
        const q = query(collection(db, 'groups'), where('members', 'array-contains', user.uid));
        const unsubscribe = onSnapshot(q, (snapshot) => {
            const groupList: Group[] = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            } as Group));
            setGroups(groupList);
        });
        return () => unsubscribe();
    }, [user]);

    if (groupId) {
        return <GroupDetails groupId={groupId} onBack={() => onNavigate('connect', { groupId: undefined })} />;
    }

    const generateInviteCode = () => {
        return Math.random().toString(36).substring(2, 8).toUpperCase();
    };

    const handleCreateGroup = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user || !newGroupName) return;
        setLoading(true);
        setError('');

        try {
            const newGroup = {
                name: newGroupName,
                description: newGroupDesc,
                createdBy: user.uid,
                members: [user.uid],
                inviteCode: generateInviteCode(),
                createdAt: serverTimestamp()
            };

            const docRef = await addDoc(collection(db, 'groups'), newGroup);
            setNewGroupName('');
            setNewGroupDesc('');
            // Auto open the new group
            onNavigate('connect', { groupId: docRef.id });
        } catch (err: any) {
            console.error(err);
            setError(`Failed to create group: ${err.message || 'Unknown error'}`);
            setLoading(false);
        }
    };

    const handleJoinGroup = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user || !joinCode) return;
        setLoading(true);
        setError('');

        try {
            // Find group by invite code
            const q = query(collection(db, 'groups'), where('inviteCode', '==', joinCode));
            const snapshot = await getDocs(q);

            if (snapshot.empty) {
                setError('Invalid invite code. Group not found.');
                setLoading(false);
                return;
            }

            const groupDoc = snapshot.docs[0];
            const groupData = groupDoc.data();

            if (groupData.members.includes(user.uid)) {
                setError('You are already a member of this group.');
                setLoading(false);
                return;
            }

            // Add user to members
            await updateDoc(doc(db, 'groups', groupDoc.id), {
                members: arrayUnion(user.uid)
            });

            setJoinCode('');
            // Go to the group we just joined
            onNavigate('connect', { groupId: groupDoc.id });
        } catch (err) {
            console.error(err);
            setError('Failed to join group. Please check the code.');
            setLoading(false);
        }
    };

    const copyToClipboard = (code: string) => {
        navigator.clipboard.writeText(code);
        alert(`Invite code ${code} copied!`);
    };

    // --- CREATE PAGE ---
    if (viewMode === 'create') {
        return (
            <div className="p-4 md:p-8 max-w-3xl mx-auto animate-fade-in">
                <button
                    onClick={() => setViewMode('list')}
                    className="flex items-center gap-2 text-slate-500 hover:text-slate-800 font-bold mb-8 transition-colors"
                >
                    <UndoIcon size={18} /> Back to Groups
                </button>

                <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-8 md:p-12">
                    <div className="flex items-center gap-4 mb-8">
                        <div className="w-16 h-16 bg-orange-100/50 rounded-2xl flex items-center justify-center text-orange-500">
                            <PlusIcon size={32} />
                        </div>
                        <div>
                            <h1 className="text-3xl font-black text-slate-800 tracking-tight">Create New Group</h1>
                            <p className="text-slate-500">Start a new collaboration space.</p>
                        </div>
                    </div>

                    <form onSubmit={handleCreateGroup} className="space-y-6">
                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-2">Group Name</label>
                            <input
                                type="text"
                                value={newGroupName}
                                onChange={(e) => setNewGroupName(e.target.value)}
                                placeholder="e.g. Study Squad"
                                className="w-full px-5 py-4 text-lg border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500 transition-all text-slate-900 font-bold placeholder:font-normal"
                                autoFocus
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-2">Description (Optional)</label>
                            <textarea
                                value={newGroupDesc}
                                onChange={(e) => setNewGroupDesc(e.target.value)}
                                placeholder="What's this group for?"
                                className="w-full px-5 py-4 text-base border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500 transition-all h-32 resize-none text-slate-900"
                            />
                        </div>
                        {error && <div className="p-4 bg-red-50 text-red-600 rounded-xl text-sm font-medium">{error}</div>}

                        <div className="pt-4">
                            <button
                                type="submit"
                                disabled={loading || !newGroupName}
                                className="w-full py-4 bg-slate-900 text-white font-bold rounded-xl hover:bg-black disabled:opacity-50 disabled:cursor-not-allowed text-lg transition-all shadow-lg shadow-slate-900/20"
                            >
                                {loading ? 'Creating...' : 'Create Group'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        );
    }

    // --- JOIN PAGE ---
    if (viewMode === 'join') {
        return (
            <div className="p-4 md:p-8 max-w-3xl mx-auto animate-fade-in">
                <button
                    onClick={() => setViewMode('list')}
                    className="flex items-center gap-2 text-slate-500 hover:text-slate-800 font-bold mb-8 transition-colors"
                >
                    <UndoIcon size={18} /> Back to Groups
                </button>

                <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-8 md:p-12">
                    <div className="flex items-center gap-4 mb-8">
                        <div className="w-16 h-16 bg-blue-100/50 rounded-2xl flex items-center justify-center text-blue-600">
                            <UsersIcon size={32} />
                        </div>
                        <div>
                            <h1 className="text-3xl font-black text-slate-800 tracking-tight">Join a Group</h1>
                            <p className="text-slate-500">Enter the 6-character code to join.</p>
                        </div>
                    </div>

                    <form onSubmit={handleJoinGroup} className="space-y-8">
                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-4 text-center">Invite Code</label>
                            <input
                                type="text"
                                value={joinCode}
                                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                                placeholder="e.g. X7K9L2"
                                className="w-full px-4 py-8 border-2 border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-center text-5xl font-mono tracking-[0.25em] uppercase font-black text-slate-900 placeholder:text-slate-200"
                                maxLength={6}
                                autoFocus
                            />
                        </div>
                        {error && <div className="p-4 bg-red-50 text-red-600 rounded-xl text-sm font-medium text-center">{error}</div>}

                        <button
                            type="submit"
                            disabled={loading || joinCode.length < 6}
                            className="w-full py-4 bg-slate-900 text-white font-bold rounded-xl hover:bg-black disabled:opacity-50 disabled:cursor-not-allowed text-lg transition-all shadow-lg shadow-slate-900/20"
                        >
                            {loading ? 'Joining...' : 'Join Group'}
                        </button>
                    </form>
                </div>
            </div>
        );
    }

    // --- LIST PAGE ---
    return (
        <div className="p-4 md:p-8 max-w-7xl mx-auto animate-fade-in">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-6">
                <div>
                    <h1 className="text-4xl font-black text-slate-800 tracking-tight mb-2">Connect Groups</h1>
                    <p className="text-slate-500 text-lg">Collaborate on tasks with friends and teams.</p>
                </div>
                <div className="flex gap-4 w-full md:w-auto">
                    <button
                        onClick={() => setViewMode('join')}
                        className="px-6 py-3 bg-white border border-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-50 transition-colors shadow-sm flex-1 md:flex-none justify-center flex"
                    >
                        Join Group
                    </button>
                    <button
                        onClick={() => setViewMode('create')}
                        className="px-6 py-3 bg-theme-primary text-white font-bold rounded-xl hover:bg-theme-secondary transition-colors shadow-lg shadow-orange-500/20 flex items-center gap-2 flex-1 md:flex-none justify-center"
                    >
                        <PlusIcon size={18} /> Create Group
                    </button>
                </div>
            </div>

            {groups.length === 0 ? (
                <div className="flex flex-col items-center justify-center p-12 bg-white rounded-3xl border border-dashed border-slate-300 shadow-sm text-center">
                    <div className="w-16 h-16 bg-orange-100/50 rounded-full flex items-center justify-center mb-4 text-orange-500">
                        <UsersIcon size={32} />
                    </div>
                    <h3 className="text-xl font-bold text-slate-800 mb-2">No Groups Yet</h3>
                    <p className="text-slate-400 max-w-md mb-6">Create a group to start sharing tasks or join one using an invite code.</p>
                    <button
                        onClick={() => setViewMode('create')}
                        className="px-6 py-2.5 bg-slate-900 text-white font-bold rounded-xl hover:bg-black transition-all"
                    >
                        Create Your First Group
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {groups.map((group) => {
                        // Generate a deterministic gradient based on group name length/char
                        const gradients = [
                            'from-blue-500 to-cyan-500',
                            'from-purple-500 to-indigo-500',
                            'from-pink-500 to-rose-500',
                            'from-orange-500 to-amber-500',
                            'from-emerald-500 to-teal-500'
                        ];
                        const gradientClass = gradients[group.name.length % gradients.length];

                        return (
                            <div
                                key={group.id}
                                onClick={() => onNavigate('connect', { groupId: group.id })}
                                className="bg-white rounded-2xl shadow-sm border border-slate-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group-card relative overflow-hidden group cursor-pointer"
                            >
                                {/* Header Color Strip */}
                                <div className={`h-24 bg-gradient-to-r ${gradientClass} relative`}>
                                    <div className="absolute -bottom-6 left-6">
                                        <div className="w-14 h-14 bg-white rounded-2xl shadow-md p-1">
                                            <div className={`w-full h-full rounded-xl bg-gradient-to-br ${gradientClass} flex items-center justify-center text-white font-black text-2xl`}>
                                                {group.name.charAt(0).toUpperCase()}
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="pt-8 p-6">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <h3 className="text-xl font-black text-slate-800 tracking-tight mb-1 truncate max-w-[200px]">{group.name}</h3>
                                            <p className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-3">
                                                {group.members.length} {group.members.length === 1 ? 'Member' : 'Members'}
                                            </p>
                                        </div>
                                    </div>

                                    <p className="text-slate-500 text-sm mb-6 line-clamp-2 min-h-[40px] leading-relaxed">
                                        {group.description || "No description provided."}
                                    </p>

                                    <div className="flex items-center gap-2 p-3 bg-slate-50 rounded-xl border border-slate-100 hover:border-slate-200 transition-colors group/code"
                                        onClick={(e) => { e.stopPropagation(); copyToClipboard(group.inviteCode); }}>
                                        <div className="flex-1">
                                            <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mb-0.5">Invite Code</p>
                                            <p className="font-mono font-bold text-slate-700 tracking-widest text-lg">{group.inviteCode}</p>
                                        </div>
                                        <button
                                            className="p-2 text-slate-400 hover:text-blue-500 hover:bg-white rounded-lg transition-all shadow-sm opacity-0 group-hover/code:opacity-100"
                                            title="Copy Code"
                                        >
                                            <CopyIcon size={18} />
                                        </button>
                                    </div>

                                    <button
                                        className="w-full mt-4 py-3 bg-slate-900 text-white font-bold rounded-xl opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 flex items-center justify-center gap-2"
                                    >
                                        Open Group <ArrowRightIcon size={16} />
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default Connect;
