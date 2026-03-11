import React from 'react';
// Force reload imports
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AdminLayout from './admin/layout/AdminLayout';
import DashboardHome from './admin/DashboardHome';
import UserManagement from './admin/UserManagement';
import AnalyticsPage from './admin/AnalyticsPage';
import SystemHealth from './admin/SystemHealth';
import SupportInbox from './admin/SupportInbox';
import SecurityLogs from './admin/SecurityLogs';
import ActivityManager from './admin/ActivityManager';

// New Components
import GalleryManager from './admin/GalleryManager';
import AnnouncementsManager from './admin/AnnouncementsManager';
import PagesManager from './admin/PagesManager';
import GamificationManager from './admin/GamificationManager';
import ChallengeManager from './admin/ChallengeManager';
import EnvironmentConfig from './admin/EnvironmentConfig';
import SystemReports from './admin/SystemReports';
import TestimonialsManager from './admin/TestimonialsManager';

const AdminPage: React.FC = () => {
    const { userRole, loading } = useAuth();

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-slate-950">
                <div className="w-12 h-12 border-4 border-white/20 border-t-white rounded-full animate-spin"></div>
            </div>
        );
    }

    // Redirect non-admin users to home
    if (userRole !== 'admin') {
        return <Navigate to="/" replace />;
    }

    return (
        <AdminLayout>
            <Routes>
                <Route index element={<DashboardHome />} />
                <Route path="users" element={<UserManagement />} />
                <Route path="activities" element={<ActivityManager />} />
                <Route path="analytics" element={<AnalyticsPage />} />
                <Route path="health" element={<SystemHealth />} />

                {/* Content */}
                <Route path="gallery" element={<GalleryManager />} />
                <Route path="announcements" element={<AnnouncementsManager />} />
                <Route path="pages" element={<PagesManager />} />

                {/* Engagement */}
                <Route path="xp" element={<GamificationManager />} />
                <Route path="challenges" element={<ChallengeManager />} />

                {/* Support & Security */}
                <Route path="support" element={<SupportInbox />} />
                <Route path="security" element={<SecurityLogs />} />
                <Route path="config" element={<EnvironmentConfig />} />
                <Route path="reports" element={<SystemReports />} />
                <Route path="testimonials" element={<TestimonialsManager />} />

                <Route path="*" element={<Navigate to="/admin" replace />} />
            </Routes>
        </AdminLayout>
    );
};

export default AdminPage;
