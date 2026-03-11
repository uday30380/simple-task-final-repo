import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
    HomeIcon, UserIcon, MessageIcon, MenuIcon, ActivityIcon,
    ServerIcon, GlobeIcon, LogOutIcon, ChevronLeftIcon, ChevronRightIcon,
    RocketIcon, AwardIcon, SettingsIcon, ShieldIcon
} from '../../Icons';

import { useAuth } from '../../../context/AuthContext';

interface AdminSidebarProps {
    isOpen: boolean;
    setIsOpen: (isOpen: boolean) => void;
}

const AdminSidebar: React.FC<AdminSidebarProps> = ({ isOpen, setIsOpen }) => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [isCollapsed, setIsCollapsed] = useState(false);

    const menuItems = [
        { path: '/admin', label: 'Overview', icon: <HomeIcon size={20} />, badge: null, end: true },
        { path: '/admin/users', label: 'Users', icon: <UserIcon size={20} />, badge: 'New' },
        { path: '/admin/activities', label: 'Activities', icon: <ActivityIcon size={20} />, badge: null },
        { path: '/admin/analytics', label: 'Analytics', icon: <ActivityIcon size={20} />, badge: null },

        // Content
        { title: 'Content' },
        { path: '/admin/announcements', label: 'Announcements', icon: <MessageIcon size={20} />, badge: null },
        { path: '/admin/testimonials', label: 'Testimonials', icon: <MessageIcon size={20} />, badge: null },
        { path: '/admin/pages', label: 'Pages', icon: <GlobeIcon size={20} />, badge: null },

        // Engagement
        { title: 'Engagement' },
        { path: '/admin/xp', label: 'Gamification', icon: <RocketIcon size={20} />, badge: null },
        { path: '/admin/challenges', label: 'Challenges', icon: <AwardIcon size={20} />, badge: null },

        // System
        { title: 'System' },
        { path: '/admin/reports', label: 'Reports', icon: <ActivityIcon size={20} />, badge: null },
        { path: '/admin/security', label: 'Security Logs', icon: <ShieldIcon size={20} />, badge: null },
        { path: '/admin/health', label: 'System Health', icon: <ServerIcon size={20} />, badge: null },
        { path: '/admin/config', label: 'Configuration', icon: <SettingsIcon size={20} />, badge: null },
        { path: '/admin/support', label: 'Support Inbox', icon: <MessageIcon size={20} />, badge: '3' },
    ];

    return (
        <>
            {/* Mobile Toggle */}
            <button
                className="md:hidden fixed top-4 left-4 z-50 p-2 bg-white backdrop-blur-md rounded-xl text-slate-900 shadow-lg border border-orange-200"
                onClick={() => setIsOpen(!isOpen)}
            >
                <MenuIcon size={24} />
            </button>

            {/* Sidebar Container */}
            <aside className={`
                fixed top-0 left-0 h-full bg-white/95 backdrop-blur-2xl border-r border-orange-100 z-40 transition-all duration-300 ease-spring
                ${isOpen ? 'translate-x-0' : '-translate-x-full'} 
                md:translate-x-0 md:static 
                ${isCollapsed ? 'md:w-20' : 'md:w-72'}
                flex flex-col shadow-2xl shadow-orange-200/20
            `}>
                {/* Desktop Collapse Toggle */}
                <button
                    onClick={() => setIsCollapsed(!isCollapsed)}
                    className="hidden md:flex absolute -right-3 top-8 w-6 h-6 bg-gradient-to-br from-orange-500 to-orange-600 rounded-full items-center justify-center text-white shadow-lg shadow-orange-500/30 hover:shadow-orange-500/50 transition-all z-50"
                >
                    {isCollapsed ? <ChevronRightIcon size={14} /> : <ChevronLeftIcon size={14} />}
                </button>

                {/* Header */}
                <div className={`p-6 flex items-center ${isCollapsed ? 'justify-center' : 'gap-3'} border-b border-orange-100 bg-gradient-to-b from-orange-50/50 to-transparent`}>
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center shadow-lg shadow-orange-500/30 shrink-0">
                        <RocketIcon size={20} className="text-white" />
                    </div>
                    {!isCollapsed && (
                        <div>
                            <h2 className="text-sm font-black text-slate-900 tracking-tight uppercase">Admin<span className="text-orange-500">Panel</span></h2>
                            <p className="text-[10px] text-slate-500 font-bold tracking-widest">V 2.1 (FIXED)</p>
                        </div>
                    )}
                </div>

                {/* Scrollable Menu */}
                <div className="flex-1 overflow-y-auto custom-scrollbar py-4 px-3 space-y-1">
                    {!isCollapsed && <h3 className="px-3 text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 opacity-50">Main Menu</h3>}

                    {menuItems.map((item, index) => {
                        if (item.title) {
                            if (isCollapsed) return null;
                            return (
                                <h3 key={index} className="px-3 text-[10px] font-black text-slate-500 uppercase tracking-widest mt-4 mb-2 opacity-50 text-left">
                                    {item.title}
                                </h3>
                            );
                        }

                        return (
                            <NavLink
                                key={item.path || index}
                                to={item.path || '#'}
                                end={item.end}
                                onClick={() => setIsOpen(false)}
                                className={({ isActive }) => `
                                w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-bold transition-all duration-200 group relative overflow-hidden
                                ${isActive
                                        ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg shadow-orange-500/25'
                                        : 'text-slate-600 hover:text-orange-600 hover:bg-orange-50'
                                    }
                                ${isCollapsed ? 'justify-center' : ''}
                            `}
                                title={isCollapsed ? item.label : ''}
                            >
                                {({ isActive }) => (
                                    <>
                                        <span className={`relative z-10 transition-transform duration-300 ${isActive ? 'scale-110' : 'group-hover:scale-110'}`}>
                                            {item.icon}
                                        </span>

                                        {!isCollapsed && (
                                            <>
                                                <span className="relative z-10 flex-1 text-left">{item.label}</span>
                                                {item.badge && (
                                                    <span className={`
                                                    relative z-10 text-[10px] px-1.5 py-0.5 rounded-md font-black
                                                    ${item.label === 'Support Inbox' ? 'bg-red-500 text-white' : ''}
                                                    ${item.label === 'Users' ? 'bg-emerald-500 text-white' : ''}
                                                    ${item.label === 'System Health' ? 'bg-amber-500 text-white' : ''}
                                                `}>
                                                        {item.badge}
                                                    </span>
                                                )}
                                            </>
                                        )}

                                        {/* Active Shine Effect */}
                                        {isActive && (
                                            <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent opacity-20"></div>
                                        )}
                                    </>
                                )}
                            </NavLink>
                        );
                    })}
                </div>

                {/* Bottom Section */}
                <div className="p-4 border-t border-orange-100 bg-orange-50/30">
                    <button
                        onClick={() => navigate('/')}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 mb-2 rounded-xl text-sm font-bold text-slate-600 hover:text-orange-600 hover:bg-orange-50 transition-all ${isCollapsed ? 'justify-center' : ''}`}
                        title="Return to Site"
                    >
                        <HomeIcon size={20} />
                        {!isCollapsed && <span>View Site</span>}
                    </button>

                    {/* Admin Profile Card */}
                    <div className={`
                        flex items-center gap-3 p-2 rounded-2xl bg-white border border-orange-200 transition-all shadow-sm
                        ${isCollapsed ? 'justify-center p-2' : 'p-3'}
                    `}>
                        <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center border-2 border-orange-300 shrink-0">
                            {user?.photoURL ?
                                <img src={user.photoURL} className="w-full h-full rounded-full object-cover" alt="Admin" /> :
                                <span className="font-bold text-orange-600">A</span>
                            }
                        </div>
                        {!isCollapsed && (
                            <div className="flex-1 overflow-hidden">
                                <p className="text-xs font-bold text-slate-900 truncate">{user?.displayName || 'Admin'}</p>
                                <p className="text-[10px] text-emerald-600 flex items-center gap-1">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                                    Online
                                </p>
                            </div>
                        )}
                        {!isCollapsed && (
                            <button onClick={logout} className="text-slate-500 hover:text-red-500 transition-colors p-1">
                                <LogOutIcon size={16} />
                            </button>
                        )}
                    </div>
                </div>
            </aside>

            {/* Overlay for mobile */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/20 backdrop-blur-sm z-30 md:hidden"
                    onClick={() => setIsOpen(false)}
                ></div>
            )}
        </>
    );
};

export default AdminSidebar;
