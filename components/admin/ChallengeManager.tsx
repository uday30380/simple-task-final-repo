import React, { useState, useEffect } from 'react';
import { db } from '../../utils/firebase';
import { collection, onSnapshot, addDoc, deleteDoc, doc, serverTimestamp, query, orderBy } from 'firebase/firestore';
import { PlusCircle, TrashIcon, TrophyIcon } from '../Icons';

interface GlobalChallenge {
    id: string;
    title: string;
    description: string;
    xpReward: number;
    duration: number; // days
    createdAt: any;
}

const ChallengeManager: React.FC = () => {
    const [challenges, setChallenges] = useState<GlobalChallenge[]>([]);
    const [newChallenge, setNewChallenge] = useState({ title: '', description: '', xpReward: 50, duration: 21 });
    const [isCreating, setIsCreating] = useState(false);

    useEffect(() => {
        const q = query(collection(db, 'global_challenges'), orderBy('createdAt', 'desc'));
        const unsubscribe = onSnapshot(q, (snapshot) => {
            setChallenges(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as GlobalChallenge)));
        });
        return () => unsubscribe();
    }, []);

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newChallenge.title) return;
        setIsCreating(true);
        try {
            await addDoc(collection(db, 'global_challenges'), {
                ...newChallenge,
                count: 0, // participants count
                createdAt: serverTimestamp()
            });
            setNewChallenge({ title: '', description: '', xpReward: 50, duration: 21 });
        } catch (error) {
            console.error("Error creating challenge:", error);
        } finally {
            setIsCreating(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Delete this global challenge?")) return;
        try {
            await deleteDoc(doc(db, 'global_challenges', id));
        } catch (error) {
            console.error("Error deleting challenge:", error);
        }
    };

    return (
        <div className="animate-fade-in space-y-8">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800">Challenge Manager</h2>
                    <p className="text-slate-500">Create global challenges for users to join.</p>
                </div>
            </div>

            {/* Create Form */}
            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
                <h3 className="text-lg font-bold text-slate-800 mb-4">Create New Challenge</h3>
                <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input
                        type="text"
                        placeholder="Challenge Title"
                        value={newChallenge.title}
                        onChange={e => setNewChallenge({ ...newChallenge, title: e.target.value })}
                        className="p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/50 font-bold text-slate-700"
                        required
                    />
                    <input
                        type="text"
                        placeholder="Description (optional)"
                        value={newChallenge.description}
                        onChange={e => setNewChallenge({ ...newChallenge, description: e.target.value })}
                        className="p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/50 text-slate-600"
                    />
                    <div className="flex items-center gap-2">
                        <label className="text-xs font-bold text-slate-500 uppercase">XP Reward:</label>
                        <input
                            type="number"
                            value={newChallenge.xpReward}
                            onChange={e => setNewChallenge({ ...newChallenge, xpReward: parseInt(e.target.value) })}
                            className="p-3 w-24 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/50 font-bold text-slate-800"
                        />
                    </div>
                    <div className="flex items-center gap-2">
                        <label className="text-xs font-bold text-slate-500 uppercase">Duration (Days):</label>
                        <input
                            type="number"
                            value={newChallenge.duration}
                            onChange={e => setNewChallenge({ ...newChallenge, duration: parseInt(e.target.value) })}
                            className="p-3 w-24 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/50 font-bold text-slate-800"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={isCreating}
                        className="md:col-span-2 py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                        {isCreating ? 'Creating...' : <><PlusCircle size={20} /> Create Challenge</>}
                    </button>
                </form>
            </div>

            {/* List */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {challenges.map(challenge => (
                    <div key={challenge.id} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm relative group hover:shadow-md transition-all">
                        <h3 className="text-xl font-black text-slate-800 mb-2">{challenge.title}</h3>
                        <p className="text-sm text-slate-500 mb-4 h-10 line-clamp-2">{challenge.description || "No description provided."}</p>

                        <div className="flex items-center gap-4 text-xs font-bold text-slate-400 uppercase tracking-wider">
                            <span className="flex items-center gap-1 text-orange-500">
                                <TrophyIcon size={14} /> {challenge.xpReward} XP
                            </span>
                            <span>{challenge.duration} Days</span>
                        </div>

                        <button
                            onClick={() => handleDelete(challenge.id)}
                            className="absolute top-4 right-4 p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all opacity-0 group-hover:opacity-100"
                        >
                            <TrashIcon size={18} />
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ChallengeManager;
