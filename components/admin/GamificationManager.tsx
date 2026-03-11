import React, { useState, useEffect } from 'react';
import { db } from '../../utils/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { SaveIcon, Zap } from 'lucide-react';

const GamificationManager: React.FC = () => {
    const [settings, setSettings] = useState({
        taskCompletionXP: 10,
        dailyLoginXP: 5,
        challengeCompletionXP: 50,
        streakBonusXP: 20
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const docRef = doc(db, 'system_settings', 'gamification');
                const docSnap = await getDoc(docRef);
                if (docSnap.exists()) {
                    setSettings(prev => ({ ...prev, ...docSnap.data() }));
                }
            } catch (error) {
                console.error("Error fetching XP settings:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchSettings();
    }, []);

    const handleSave = async () => {
        setSaving(true);
        try {
            await setDoc(doc(db, 'system_settings', 'gamification'), settings, { merge: true });
            setTimeout(() => setSaving(false), 800);
        } catch (error) {
            console.error("Error saving XP settings:", error);
            setSaving(false);
            alert("Failed to save settings.");
        }
    };

    if (loading) return <div className="p-8 text-center text-slate-500">Loading gamification settings...</div>;

    return (
        <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800">XP & Gamification</h2>
                    <p className="text-slate-500">Configure XP rewards and level thresholds.</p>
                </div>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
                <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-yellow-50 rounded-lg text-yellow-500">
                        <Zap size={24} />
                    </div>
                    <h3 className="text-xl font-bold text-slate-800">Global XP Rates</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Task Completion</label>
                        <input
                            type="number"
                            value={settings.taskCompletionXP}
                            onChange={(e) => setSettings({ ...settings, taskCompletionXP: parseInt(e.target.value) })}
                            className="w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/50 font-bold text-slate-800"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Daily Login Bonus</label>
                        <input
                            type="number"
                            value={settings.dailyLoginXP}
                            onChange={(e) => setSettings({ ...settings, dailyLoginXP: parseInt(e.target.value) })}
                            className="w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/50 font-bold text-slate-800"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Challenge Completion</label>
                        <input
                            type="number"
                            value={settings.challengeCompletionXP}
                            onChange={(e) => setSettings({ ...settings, challengeCompletionXP: parseInt(e.target.value) })}
                            className="w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/50 font-bold text-slate-800"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Streak Bonus (7 days)</label>
                        <input
                            type="number"
                            value={settings.streakBonusXP}
                            onChange={(e) => setSettings({ ...settings, streakBonusXP: parseInt(e.target.value) })}
                            className="w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/50 font-bold text-slate-800"
                        />
                    </div>
                </div>

                <div className="flex justify-end pt-8">
                    <button
                        onClick={handleSave}
                        disabled={saving}
                        className="flex items-center gap-2 px-6 py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl shadow-lg shadow-slate-900/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed transform active:scale-95"
                    >
                        {saving ? 'Saving...' : <><SaveIcon size={20} /> Save Configuration</>}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default GamificationManager;
