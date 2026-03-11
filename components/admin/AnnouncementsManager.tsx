import React, { useState, useEffect } from 'react';
import { db } from '../../utils/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { BellIcon, SaveIcon, LockIcon } from '../Icons'; // Adjusted import

const AnnouncementsManager: React.FC = () => {
    const [announcement, setAnnouncement] = useState('');
    const [isActive, setIsActive] = useState(false);
    const [maintenanceMode, setMaintenanceMode] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        fetchSettings();
    }, []);

    const fetchSettings = async () => {
        try {
            const docRef = doc(db, 'system_settings', 'global');
            const docSnap = await getDoc(docRef);
            if (docSnap.exists()) {
                const data = docSnap.data();
                setAnnouncement(data.announcement || '');
                setIsActive(data.showAnnouncement || false);
                setMaintenanceMode(data.maintenanceMode || false);
            }
        } catch (error) {
            console.error("Error fetching settings:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            await setDoc(doc(db, 'system_settings', 'global'), {
                announcement,
                showAnnouncement: isActive,
                maintenanceMode,
                updatedAt: new Date()
            }, { merge: true });

            setTimeout(() => setSaving(false), 800);
        } catch (error) {
            console.error("Error saving settings:", error);
            setSaving(false);
            alert("Failed to save settings.");
        }
    };

    if (loading) return <div className="p-8 text-center text-slate-500">Loading settings...</div>;

    return (
        <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800">Announcements & Maintenance</h2>
                    <p className="text-slate-500">Manage global banners and site access.</p>
                </div>
            </div>

            {/* Global Announcement */}
            <div className="bg-white border border-slate-100 rounded-3xl p-6 relative overflow-hidden shadow-xl shadow-slate-200/50">
                <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-orange-50 rounded-lg text-orange-500">
                        <BellIcon size={24} />
                    </div>
                    <h2 className="text-xl font-bold text-slate-800">Global Announcement</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-4">
                        <div>
                            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Banner Message</label>
                            <textarea
                                value={announcement}
                                onChange={(e) => setAnnouncement(e.target.value)}
                                placeholder="e.g., Scheduled maintenance tonight at 10 PM..."
                                className="w-full h-32 bg-slate-50 border border-slate-200 rounded-xl p-4 text-slate-700 focus:outline-none focus:ring-2 focus:ring-orange-500/50 resize-none font-medium placeholder-slate-400"
                            />
                        </div>

                        <div className="flex items-center justify-between">
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={isActive}
                                    onChange={(e) => setIsActive(e.target.checked)}
                                    className="sr-only peer"
                                />
                                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-200 rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-600"></div>
                                <span className="ms-3 text-sm font-medium text-slate-600">Show Banner to Users</span>
                            </label>
                        </div>
                    </div>

                    {/* Live Preview */}
                    <div className="space-y-2">
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Live Preview</label>
                        <div className="bg-slate-100 rounded-xl border border-slate-200 p-4 h-32 flex items-center justify-center relative overflow-hidden group">
                            {isActive && announcement ? (
                                <div className="absolute top-4 left-4 right-4 bg-orange-600 text-white px-4 py-3 rounded-lg shadow-lg flex items-center gap-3 animate-slide-down">
                                    <BellIcon size={16} className="shrink-0" />
                                    <span className="text-xs font-bold">{announcement}</span>
                                </div>
                            ) : (
                                <p className="text-slate-400 text-xs italic">Banner is hidden or empty.</p>
                            )}

                            {/* Mock UI Background */}
                            <div className="absolute inset-x-0 bottom-0 h-1/2 bg-white/50 border-t border-slate-200"></div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Maintenance Mode */}
            <div className={`bg-white border ${maintenanceMode ? 'border-rose-200 bg-rose-50/10' : 'border-slate-100'} rounded-3xl p-6 shadow-xl shadow-slate-200/50 transition-colors`}>
                <div className="flex items-center gap-3 mb-6">
                    <div className={`p-2 rounded-lg ${maintenanceMode ? 'bg-rose-100 text-rose-600' : 'bg-slate-100 text-slate-500'}`}>
                        <LockIcon size={24} />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-slate-800">Maintenance Mode</h2>
                        <p className="text-xs text-slate-500">Restricts access to the app for non-admin users.</p>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <label className="relative inline-flex items-center cursor-pointer">
                        <input
                            type="checkbox"
                            checked={maintenanceMode}
                            onChange={(e) => setMaintenanceMode(e.target.checked)}
                            className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-rose-200 rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-rose-600"></div>
                        <span className="ms-3 text-sm font-bold text-slate-700">
                            {maintenanceMode ? 'Maintenance ACTIVE' : 'Maintenance Disabled'}
                        </span>
                    </label>
                </div>
            </div>

            {/* Save Button */}
            <div className="flex justify-end pt-4">
                <button
                    onClick={handleSave}
                    disabled={saving}
                    className="flex items-center gap-2 px-6 py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl shadow-lg shadow-slate-900/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed transform active:scale-95"
                >
                    {saving ? (
                        <>Saving...</>
                    ) : (
                        <>
                            <SaveIcon size={20} />
                            Save Configuration
                        </>
                    )}
                </button>
            </div>
        </div>
    );
};

export default AnnouncementsManager;
