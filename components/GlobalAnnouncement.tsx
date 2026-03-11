import React from 'react';
import { BellIcon } from './Icons';

interface GlobalAnnouncementProps {
    message: string;
}

const GlobalAnnouncement: React.FC<GlobalAnnouncementProps> = ({ message }) => {
    if (!message) return null;

    return (
        <div className="bg-gradient-to-r from-orange-500 to-amber-600 text-white px-4 py-3 shadow-lg relative z-50 animate-slide-down">
            <div className="max-w-7xl mx-auto flex items-center justify-center gap-3 text-sm font-bold tracking-wide">
                <BellIcon size={18} className="animate-pulse shrink-0" />
                <span className="text-center">{message}</span>
            </div>
        </div>
    );
};

export default GlobalAnnouncement;
