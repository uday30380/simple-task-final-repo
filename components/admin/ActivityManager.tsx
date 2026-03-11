import React, { useState, useEffect } from 'react';
import { db } from '../../utils/firebase';
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc } from 'firebase/firestore';
import { Trash2, Save, X, Edit2, Activity } from 'lucide-react';
// import * as LucideIcons from 'lucide-react'; // REMOVED for performance
import { iconMap } from '../../utils/supportedIcons';

interface ActivityItem {
    id: string;
    label: string;
    xp: number;
    color: string;
    iconName: string;
    key: string;
}

const ActivityManager: React.FC = () => {
    const [activities, setActivities] = useState<ActivityItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [formData, setFormData] = useState<Omit<ActivityItem, 'id'>>({
        label: '',
        xp: 10,
        color: '#38bdf8',
        iconName: 'Activity',
        key: ''
    });

    useEffect(() => {
        fetchActivities();
    }, []);

    const fetchActivities = async () => {
        try {
            const snap = await getDocs(collection(db, 'healthActivities'));
            const data: ActivityItem[] = [];
            snap.forEach(doc => data.push({ id: doc.id, ...doc.data() } as ActivityItem));

            // If empty, seed with defaults (optional, but good for first run)
            if (data.length === 0) {
                // We rely on the user adding them manually or running a seed script
            }

            setActivities(data);
        } catch (error) {
            console.error("Error fetching activities:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (editingId) {
                await updateDoc(doc(db, 'healthActivities', editingId), formData);
                setActivities(prev => prev.map(a => a.id === editingId ? { ...formData, id: editingId } : a));
                setEditingId(null);
            } else {
                const docRef = await addDoc(collection(db, 'healthActivities'), formData);
                setActivities(prev => [...prev, { ...formData, id: docRef.id }]);
            }
            setFormData({ label: '', xp: 10, color: '#38bdf8', iconName: 'Activity', key: '' });
        } catch (error) {
            console.error("Error saving activity:", error);
            alert("Failed to save activity.");
        }
    };

    const handleEdit = (item: ActivityItem) => {
        setEditingId(item.id);
        setFormData({
            label: item.label,
            xp: item.xp,
            color: item.color,
            iconName: item.iconName,
            key: item.key
        });
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Are you sure? This will remove the activity for everyone.")) return;
        try {
            await deleteDoc(doc(db, 'healthActivities', id));
            setActivities(prev => prev.filter(a => a.id !== id));
        } catch (error) {
            console.error("Error deleting activity:", error);
        }
    };

    const renderIcon = (name: string) => {
        const IconComponent = iconMap[name];
        const FinalIcon = IconComponent || Activity;
        return <FinalIcon className="w-5 h-5" />;
    };

    return (
        <div className="p-6 bg-slate-900/50 rounded-3xl border border-slate-800">
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
                <Activity className="w-6 h-6 text-indigo-400" /> Activity Manager
            </h2>

            {/* List */}
            <div className="grid grid-cols-1 gap-4 mb-8">
                {loading ? <p className="text-slate-400">Loading activities...</p> : activities.length === 0 ? <p className="text-slate-500">No activities found. Add one below!</p> : null}

                {activities.map(item => (
                    <div key={item.id} className="flex items-center justify-between p-4 bg-slate-800/50 rounded-xl border border-slate-700/50">
                        <div className="flex items-center gap-4">
                            <div className="p-2 rounded-lg" style={{ backgroundColor: `${item.color}20`, color: item.color }}>
                                {renderIcon(item.iconName)}
                            </div>
                            <div>
                                <h4 className="font-bold text-white">{item.label}</h4>
                                <p className="text-xs text-slate-400">{item.xp} XP • Key: {item.key || 'None'}</p>
                            </div>
                        </div>
                        <div className="flex gap-2">
                            <button onClick={() => handleEdit(item)} className="p-2 hover:bg-slate-700 rounded-lg text-slate-400 hover:text-white transition-colors">
                                <Edit2 className="w-4 h-4" />
                            </button>
                            <button onClick={() => handleDelete(item.id)} className="p-2 hover:bg-red-500/20 rounded-lg text-slate-400 hover:text-red-400 transition-colors">
                                <Trash2 className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {/* Form */}
            <form onSubmit={handleSave} className="bg-slate-800/30 p-6 rounded-2xl border border-slate-700">
                <h3 className="text-lg font-bold text-white mb-4">{editingId ? 'Edit Activity' : 'Add New Activity'}</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="text-xs text-slate-400 block mb-1">Label</label>
                        <input
                            required
                            className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-white focus:outline-none focus:border-indigo-500"
                            value={formData.label}
                            onChange={e => setFormData({ ...formData, label: e.target.value })}
                        />
                    </div>
                    <div>
                        <label className="text-xs text-slate-400 block mb-1">XP Reward</label>
                        <input
                            type="number"
                            required
                            className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-white focus:outline-none focus:border-indigo-500"
                            value={formData.xp}
                            onChange={e => setFormData({ ...formData, xp: parseInt(e.target.value) })}
                        />
                    </div>
                    <div>
                        <label className="text-xs text-slate-400 block mb-1">Color (Hex)</label>
                        <div className="flex gap-2">
                            <input
                                type="color"
                                className="w-10 h-10 rounded cursor-pointer bg-transparent"
                                value={formData.color}
                                onChange={e => setFormData({ ...formData, color: e.target.value })}
                            />
                            <input
                                type="text"
                                className="flex-1 bg-slate-900 border border-slate-700 rounded-lg p-2 text-white focus:outline-none focus:border-indigo-500"
                                value={formData.color}
                                onChange={e => setFormData({ ...formData, color: e.target.value })}
                            />
                        </div>
                    </div>
                    <div>
                        <label className="text-xs text-slate-400 block mb-1">Icon Name (Lucide)</label>
                        <input
                            type="text"
                            placeholder="e.g. Zap, Heart, Activity"
                            className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-white focus:outline-none focus:border-indigo-500"
                            value={formData.iconName}
                            onChange={e => setFormData({ ...formData, iconName: e.target.value })}
                        />
                        <div className="mt-1 text-xs text-slate-500 flex items-center gap-1">
                            Preview: {renderIcon(formData.iconName)}
                        </div>
                    </div>
                    <div>
                        <label className="text-xs text-slate-400 block mb-1">Shortcut Key</label>
                        <input
                            type="text"
                            maxLength={1}
                            placeholder="e.g. 1"
                            className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-white focus:outline-none focus:border-indigo-500"
                            value={formData.key}
                            onChange={e => setFormData({ ...formData, key: e.target.value })}
                        />
                    </div>
                </div>

                <div className="flex gap-3 mt-6">
                    <button type="submit" className="px-4 py-2 bg-indigo-500 hover:bg-indigo-600 text-white font-bold rounded-lg flex items-center gap-2 transition-colors">
                        <Save className="w-4 h-4" /> {editingId ? 'Update Activity' : 'Add Activity'}
                    </button>
                    {editingId && (
                        <button
                            type="button"
                            onClick={() => { setEditingId(null); setFormData({ label: '', xp: 10, color: '#38bdf8', iconName: 'Activity', key: '' }); }}
                            className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-slate-300 font-bold rounded-lg flex items-center gap-2 transition-colors"
                        >
                            <X className="w-4 h-4" /> Cancel
                        </button>
                    )}
                </div>
            </form>
        </div>
    );
};

export default ActivityManager;
