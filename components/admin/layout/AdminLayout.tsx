import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import AdminSidebar from './AdminSidebar';
import BackgroundWrapper from '../../BackgroundWrapper';

interface AdminLayoutProps {
    children?: React.ReactNode;
}

const AdminLayout: React.FC<AdminLayoutProps> = ({ children }) => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const location = useLocation();

    // Helper to get current view name from path
    const getCurrentViewName = () => {
        const path = location.pathname;
        if (path === '/admin') return 'Overview';
        const section = path.split('/admin/')[1];
        if (!section) return 'Overview';
        return section.charAt(0).toUpperCase() + section.slice(1).replace('-', ' ');
    };

    return (
        <div className="flex min-h-screen bg-gradient-to-br from-orange-50 via-white to-amber-50 font-sans selection:bg-orange-500/20">
            <AdminSidebar
                isOpen={isSidebarOpen}
                setIsOpen={setIsSidebarOpen}
            />

            <main className="flex-1 p-4 md:p-8 animate-fade-in w-full max-w-[100vw] overflow-y-auto h-screen custom-scrollbar relative flex flex-col">
                <BackgroundWrapper />

                {/* Top Bar (Breadcrumbs & Status) */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 sticky top-0 z-20 bg-white/80 backdrop-blur-md pt-2 pb-4 -mx-4 px-4 md:-mx-8 md:px-8 border-b border-orange-100 rounded-xl">
                    <div className="flex items-center gap-2 text-sm font-medium text-slate-500">
                        <span className="text-slate-400">Admin</span>
                        <span>/</span>
                        <span className="text-orange-500 capitalize font-bold">{getCurrentViewName()}</span>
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

                {/* Content Area */}
                <div className="flex-1 max-w-7xl mx-auto w-full">
                    {children || <Outlet />}
                </div>
            </main>
        </div>
    );
};

export default AdminLayout;
