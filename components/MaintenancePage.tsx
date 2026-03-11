import React from 'react';
import { LockIcon } from './Icons';

interface MaintenancePageProps {
    onLogin?: () => void;
}

const MaintenancePage: React.FC<MaintenancePageProps> = () => {
    return (
        <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-4 text-center overflow-hidden relative selection:bg-orange-500/30">

            {/* Animated Background Grid */}
            <div className="absolute inset-0 z-0 opacity-20"
                style={{
                    backgroundImage: 'radial-gradient(#fb923c 1px, transparent 1px)',
                    backgroundSize: '32px 32px'
                }}>
            </div>

            {/* Ambient Glows */}
            <div className="absolute top-0 left-1/4 w-96 h-96 bg-orange-500/20 rounded-full blur-[128px] animate-pulse-slow"></div>
            <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-amber-500/20 rounded-full blur-[128px] animate-pulse-slow" style={{ animationDelay: '2s' }}></div>

            <div className="relative z-10 max-w-2xl w-full">
                {/* Icon Container with Rings */}
                <div className="relative w-32 h-32 mx-auto mb-12">
                    <div className="absolute inset-0 bg-orange-500/20 rounded-full animate-ping-slow"></div>
                    <div className="absolute inset-2 bg-orange-500/40 rounded-full animate-ping-slow" style={{ animationDelay: '0.5s' }}></div>
                    <div className="absolute inset-0 bg-gradient-to-tr from-orange-500 to-amber-500 rounded-full shadow-[0_0_50px_rgba(249,115,22,0.5)] flex items-center justify-center animate-float">
                        <LockIcon size={48} className="text-white drop-shadow-md" />
                    </div>
                </div>

                {/* Typography with Reveals */}
                <div className="space-y-6 animate-fade-in-up">
                    <h1 className="text-5xl md:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white via-orange-100 to-white tracking-tight drop-shadow-2xl">
                        Under Maintenance
                    </h1>
                    <p className="text-lg md:text-xl text-slate-400 max-w-lg mx-auto leading-relaxed">
                        We are currently upgrading our systems to provide you with a faster, more secure experience.
                    </p>
                </div>

                {/* Progress Indicator */}
                <div className="mt-16 max-w-md mx-auto">
                    <div className="flex justify-between text-xs font-bold text-orange-500 uppercase tracking-widest mb-2">
                        <span>System Upgrade</span>
                        <span className="animate-pulse">Processing...</span>
                    </div>
                    <div className="h-1 bg-slate-800 rounded-full overflow-hidden relative">
                        <div className="absolute inset-y-0 left-0 bg-gradient-to-r from-orange-500 to-amber-500 w-1/3 animate-loading-bar shadow-[0_0_20px_rgba(249,115,22,0.8)]"></div>
                    </div>
                    <div className="flex justify-between text-xs text-slate-600 mt-2 font-mono">
                        <span>EST: 15 Mins</span>
                        <span>v2.4.0</span>
                    </div>
                </div>
            </div>

            {/* Footer */}
            <div className="absolute bottom-8 w-full text-center z-10">
                <p className="text-slate-600 text-xs tracking-widest uppercase opacity-50">SimpleTasks &copy; {new Date().getFullYear()}</p>
            </div>
        </div>
    );
};

export default MaintenancePage;
