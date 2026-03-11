import React from 'react';
import { HomeIcon, LayoutIcon, InfoIcon, CalendarIcon, TargetIcon, PhoneIcon, ActivityIcon, ShieldIcon, UsersIcon, AwardIcon, RocketIcon } from './Icons';
import { useAuth } from '../context/AuthContext';
import Logo from './Logo';

interface SidebarProps {
    currentView: string;
    onNavigate: (view: any) => void;
    isOpen: boolean;
    onClose: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, onNavigate, isOpen, onClose }) => {
    const { user, userRole, logout } = useAuth();

    const menuItems = [
        { id: 'home', label: 'Home', icon: HomeIcon },
        { id: 'kanban', label: 'Board', icon: LayoutIcon },
        { id: 'calendar', label: 'Calendar', icon: CalendarIcon },
        { id: 'focus', label: 'Focus', icon: TargetIcon },
        { id: 'studentChart', label: 'Student Wellness', icon: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" /></svg> },
        { id: 'connect', label: 'Connect', icon: UsersIcon },
        { id: 'challenge', label: '21 Days Challenge', icon: RocketIcon },
        { id: 'certificates', label: 'Certificates', icon: AwardIcon },
        { id: 'activity', label: 'Activity', icon: ActivityIcon },
        { id: 'why', label: 'Why', icon: InfoIcon },
        { id: 'contact', label: 'Contact', icon: PhoneIcon },
        { id: 'testimonials', label: 'Testimonials', icon: () => <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg> },

    ];

    // Admin Button
    if (userRole === 'admin') {
        menuItems.push({ id: 'admin', label: 'Admin Panel', icon: ShieldIcon });
    }

    return (
        <>
            {/* Mobile Overlay */}
            <div
                className={`fixed inset-0 bg-black/20 backdrop-blur-sm z-40 md:hidden transition-all duration-500 ${isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
                onClick={onClose}
            />

            <aside className={`
                w-20 lg:w-64 h-screen fixed left-0 top-0 flex flex-col z-50 
                transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)]
                md:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'}
                bg-white/80 backdrop-blur-2xl border-r border-white/60 shadow-2xl shadow-slate-200/50
            `}>
                {/* Ambient Glow */}
                <div className="absolute top-0 left-0 w-full h-64 bg-orange-500/5 blur-[80px] pointer-events-none"></div>

                {/* Header / Logo Area */}
                <div className="flex flex-col items-center mb-6 mt-8 relative z-10 px-4">
                    <Logo
                        size="medium"
                        showText={true}
                        animated={true}
                        onClick={() => onNavigate('home')}
                    />
                </div>

                {/* Navigation Menu */}
                <nav className="flex-1 flex flex-col gap-2 overflow-y-auto scrollbar-hide py-2 px-3">
                    {menuItems.map((item) => {
                        const isActive = currentView === item.id;
                        const Icon = item.icon;

                        return (
                            <button
                                key={item.id}
                                onClick={() => onNavigate(item.id)}
                                className={`
                                    relative flex items-center gap-4 px-3 py-3 rounded-xl transition-all duration-300 group
                                    ${isActive
                                        ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/25'
                                        : 'text-slate-500 hover:bg-orange-50 hover:text-orange-600'
                                    }
                                    ${!isActive && 'hover:translate-x-1'}
                                `}
                            >
                                {/* "Magic Spotlight" Active Background */}
                                {isActive && (
                                    <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 opacity-20 shadow-[0_0_20px_rgba(249,115,22,0.3)] animate-pulse-slow"></div>
                                )}

                                <div className="relative z-10 flex items-center justify-center w-6 lg:w-auto">
                                    <Icon size={22} className={`transition-transform duration-300 ${isActive ? 'scale-110 text-white' : 'group-hover:scale-110'}`} />
                                </div>
                                <span className={`hidden lg:block text-sm font-bold tracking-wide z-10 transition-all ${isActive ? 'translate-x-1 text-white' : ''}`}>{item.label}</span>

                                {/* Active Indicator Glow (Extra) */}
                                {isActive && (
                                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-white/50 rounded-r-full"></div>
                                )}
                            </button>
                        );
                    })}
                </nav>

                {/* Footer / Profile */}
                <div className="mt-auto px-3 pb-6 pt-4 border-t border-slate-100 bg-slate-50/50">

                    {user && (
                        <div
                            onClick={() => onNavigate('profile')}
                            className="flex items-center gap-3 p-2 rounded-xl hover:bg-white transition-colors cursor-pointer group mb-2 border border-transparent hover:border-slate-100 hover:shadow-sm"
                        >
                            <div className="w-10 h-10 rounded-full bg-slate-200 border-2 border-white group-hover:border-orange-200 transition-colors overflow-hidden shrink-0 shadow-sm">
                                {user?.photoURL ?
                                    <img src={user.photoURL} alt="User" className="w-full h-full object-cover" /> :
                                    <div className="w-full h-full flex items-center justify-center text-xs font-bold text-slate-500">{user?.displayName?.[0] || 'U'}</div>
                                }
                            </div>
                            <div className="hidden lg:block overflow-hidden">
                                <p className="text-sm font-bold text-slate-700 truncate group-hover:text-orange-600 transition-colors">{user.displayName || 'User'}</p>
                                <p className="text-[10px] text-slate-400 font-medium">View Profile</p>
                            </div>
                        </div>
                    )}

                    <button
                        onClick={logout}
                        className="flex items-center justify-center gap-2 px-3 py-3 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl w-full transition-all text-sm font-bold group"
                        title="Log Out"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="transition-transform group-hover:-translate-x-0.5">
                            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                            <polyline points="16 17 21 12 16 7"></polyline>
                            <line x1="21" y1="12" x2="9" y2="12"></line>
                        </svg>
                        <span className="hidden lg:block">Log Out</span>
                    </button>
                </div>
            </aside>
        </>
    );
};

export default Sidebar;
