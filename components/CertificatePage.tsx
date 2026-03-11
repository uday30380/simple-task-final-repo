import React, { useEffect, useRef, useState } from 'react';
import { Share2, Download, ArrowLeft, Star } from 'lucide-react';
import confetti from 'canvas-confetti';
import { useAuth } from '../context/AuthContext';

export type CertificateType = 'bronze' | 'gold' | 'diamond';

interface CertificatePageProps {
    type?: CertificateType;
    level?: number;
    customTitle?: string;
    onBack: () => void;
}

const CertificatePage: React.FC<CertificatePageProps> = ({ type = 'bronze', level = 1, customTitle, onBack }) => {
    const { user, userStats } = useAuth();
    const certificateRef = useRef<HTMLDivElement>(null);
    const [scale, setScale] = useState(1);

    // Default values if not provided
    const activeType = type;
    const activeLevel = level || userStats?.level || 1;
    const userName = user?.displayName || 'Valued User';

    // Handle resize to scale the certificate proportionally
    useEffect(() => {
        const handleResize = () => {
            if (certificateRef.current) {
                const parent = certificateRef.current.parentElement;
                if (parent) {
                    const parentWidth = parent.clientWidth - 40; // 20px padding on each side
                    const baseWidth = 1000; // Base width of the design
                    const newScale = Math.min(1, parentWidth / baseWidth);
                    setScale(newScale);
                }
            }
        };

        window.addEventListener('resize', handleResize);
        handleResize(); // Initial calculation

        return () => window.removeEventListener('resize', handleResize);
    }, []);

    useEffect(() => {
        const duration = 2500;
        const end = Date.now() + duration;

        const colors = activeType === 'bronze'
            ? ['#cd7f32', '#ffd700', '#ffffff']
            : activeType === 'gold'
                ? ['#ffd700', '#ffeb3b', '#ffffff']
                : ['#06b6d4', '#e0f2fe', '#ffffff'];

        const frame = () => {
            confetti({
                particleCount: 3,
                angle: 60,
                spread: 55,
                origin: { x: 0 },
                colors: colors
            });
            confetti({
                particleCount: 3,
                angle: 120,
                spread: 55,
                origin: { x: 1 },
                colors: colors
            });

            if (Date.now() < end) {
                requestAnimationFrame(frame);
            }
        };
        frame();
    }, [activeType]);

    const getTheme = () => {
        switch (activeType) {
            case 'diamond':
                return {
                    bg: 'bg-white',
                    border: 'border-cyan-500',
                    innerBorder: 'border-cyan-200',
                    gradient: 'from-cyan-50 via-white to-blue-50',
                    text: 'text-cyan-900',
                    accent: 'text-cyan-600',
                    title: 'Diamond Master',
                    icon: '💎',
                    sealColor: 'bg-cyan-500',
                    ribbonColor: 'from-cyan-600 to-blue-700'
                };
            case 'gold':
                return {
                    bg: 'bg-white',
                    border: 'border-amber-400',
                    innerBorder: 'border-amber-200',
                    gradient: 'from-amber-50 via-white to-yellow-50',
                    text: 'text-amber-950',
                    accent: 'text-amber-600',
                    title: 'Gold Achiever',
                    icon: '🏆',
                    sealColor: 'bg-amber-500',
                    ribbonColor: 'from-amber-600 to-orange-700'
                };
            case 'bronze':
            default:
                return {
                    bg: 'bg-white',
                    border: 'border-orange-400',
                    innerBorder: 'border-orange-200',
                    gradient: 'from-orange-50 via-white to-stone-100',
                    text: 'text-stone-900',
                    accent: 'text-orange-700',
                    title: 'Bronze Starter',
                    icon: '🥉',
                    sealColor: 'bg-orange-600',
                    ribbonColor: 'from-orange-700 to-stone-700'
                };
        }
    };

    const theme = getTheme();
    const date = React.useMemo(() => new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }), []);

    const handleSave = () => {
        window.print();
    };

    const handleShare = async () => {
        if (navigator.share) {
            try {
                await navigator.share({
                    title: `Certificate: ${theme.title}`,
                    text: `I earned the ${theme.title} certificate on SimpleTasks!`,
                    url: window.location.href,
                });
            } catch (error) {
                console.log('Error sharing:', error);
            }
        } else {
            navigator.clipboard.writeText(window.location.href);
            alert('Link copied to clipboard!');
        }
    };

    return (
        <div className="w-full min-h-screen bg-orange-50 flex flex-col items-center font-sans selection:bg-orange-200">
            {/* Print Styles */}
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;500;600;700;800;900&family=Great+Vibes&family=Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;1,400&display=swap');
                
                @media print {
                    @page { size: landscape; margin: 0; }
                    body { 
                        -webkit-print-color-adjust: exact !important; 
                        print-color-adjust: exact !important; 
                        background: white !important;
                    }
                    .no-print { display: none !important; }
                    .print-container { 
                        transform: scale(1) !important;
                        width: 100% !important;
                        height: 100vh !important;
                        position: static !important;
                        box-shadow: none !important;
                        margin: 0 !important;
                        border-radius: 0 !important;
                    }
                    .print-wrapper {
                        padding: 0 !important;
                        height: 100vh !important;
                        display: flex !important;
                        align-items: center !important;
                        justify-content: center !important;
                        background: white !important;
                    }
                }
                .font-cinzel { font-family: 'Cinzel', serif; }
                .font-playfair { font-family: 'Playfair Display', serif; }
                .font-vibes { font-family: 'Great Vibes', cursive; }
            `}</style>

            {/* Header */}
            <div className="w-full p-4 md:p-6 no-print flex items-center justify-between z-10 bg-white/80 backdrop-blur-md sticky top-0 shadow-sm border-b border-orange-100">
                <button
                    onClick={onBack}
                    className="flex items-center gap-2 px-4 py-2 bg-white hover:bg-orange-50 text-slate-600 hover:text-orange-600 rounded-xl transition-all font-bold border border-slate-200 hover:border-orange-200 shadow-sm"
                >
                    <ArrowLeft size={18} /> <span className="hidden sm:inline">Back</span>
                </button>

                <h1 className="text-orange-900/80 font-cinzel font-bold text-lg hidden md:block tracking-widest">Certificate Preview</h1>

                <div className="flex gap-2">
                    <button
                        onClick={handleSave}
                        className="px-4 py-2 bg-white text-orange-600 border border-orange-200 rounded-xl font-bold hover:bg-orange-50 transition-all flex items-center gap-2 shadow-sm"
                    >
                        <Download size={18} /> <span className="hidden sm:inline">Download</span>
                    </button>
                    <button
                        onClick={handleShare}
                        className="px-4 py-2 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-xl font-bold hover:from-orange-600 hover:to-orange-700 transition-all flex items-center gap-2 shadow-md shadow-orange-200"
                    >
                        <Share2 size={18} /> <span className="hidden sm:inline">Share</span>
                    </button>
                    <button
                        onClick={() => {
                            if (user) {
                                import('../utils/emailService').then(({ sendCertificateEmail }) => {
                                    sendCertificateEmail(user as any, theme.title, activeLevel);
                                    alert(`Certificate emailed to ${user.email}!`);
                                }).catch(err => console.error("Failed to load email service", err));
                            }
                        }}
                        className="px-4 py-2 bg-indigo-500 text-white rounded-xl font-bold hover:bg-indigo-600 transition-all flex items-center gap-2 shadow-md hover:shadow-lg"
                        title="Email Certificate"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="16" x="2" y="4" rx="2" /><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" /></svg>
                        <span className="hidden sm:inline">Email</span>
                    </button>
                </div>
            </div>

            {/* Certificate Container */}
            <div className="flex-1 w-full flex items-center justify-center p-4 md:p-8 overflow-hidden print-wrapper bg-orange-50/50">

                {/* Scalable Wrapper */}
                <div
                    style={{
                        transform: `scale(${scale})`,
                        width: '1000px', // Fixed base width
                        height: '700px', // Fixed aspect ratio
                        transformOrigin: 'center center' // Scale from center
                    }}
                    className="relative transition-transform duration-300 ease-out print-container shadow-2xl shadow-orange-900/5"
                    ref={certificateRef}
                >
                    <div className={`w-full h-full bg-white relative overflow-hidden flex flex-col border-[12px] ${theme.border}`}>
                        {/* Background Pattern */}
                        <div className={`absolute inset-0 bg-gradient-to-br ${theme.gradient} opacity-50`}></div>
                        <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(circle at 10px 10px, black 1px, transparent 0)', backgroundSize: '30px 30px' }}></div>

                        {/* Inner Border */}
                        <div className={`absolute inset-3 border-[2px] ${theme.innerBorder} flex flex-col`}>

                            {/* Corner Decorations */}
                            <div className={`absolute top-0 left-0 w-24 h-24 border-t-4 border-l-4 ${theme.border}`}></div>
                            <div className={`absolute top-0 right-0 w-24 h-24 border-t-4 border-r-4 ${theme.border}`}></div>
                            <div className={`absolute bottom-0 left-0 w-24 h-24 border-b-4 border-l-4 ${theme.border}`}></div>
                            <div className={`absolute bottom-0 right-0 w-24 h-24 border-b-4 border-r-4 ${theme.border}`}></div>

                            {/* Content */}
                            <div className="flex-1 flex flex-col items-center justify-between py-12 px-16 relative z-10">

                                {/* Header */}
                                <div className="text-center w-full">
                                    <div className="flex justify-center mb-6">
                                        <div className="text-5xl filter drop-shadow-lg grayscale-[0.2]">{theme.icon}</div>
                                    </div>
                                    <h1 className="font-cinzel text-5xl font-black uppercase text-slate-800 tracking-[0.2em] mb-4">
                                        Certificate
                                    </h1>
                                    <div className="flex items-center justify-center gap-4 mb-2">
                                        <div className="h-px w-20 bg-slate-300"></div>
                                        <span className={`font-cinzel text-xl font-bold uppercase tracking-widest ${theme.accent}`}>Of Achievement</span>
                                        <div className="h-px w-20 bg-slate-300"></div>
                                    </div>
                                </div>

                                {/* Body */}
                                <div className="text-center w-full my-4">
                                    <p className="font-playfair text-xl text-slate-500 italic mb-6">This certificate is proudly presented to</p>

                                    <div className="relative inline-block mb-6">
                                        <h2 className="font-playfair text-6xl md:text-7xl font-bold text-slate-900 tracking-wide border-b-2 border-slate-200 pb-4 px-12 min-w-[500px]">
                                            {userName}
                                        </h2>
                                    </div>

                                    <p className="font-playfair text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed">
                                        For outstanding dedication and remarkable consistency in completing
                                        {customTitle ? (
                                            <span className="font-bold text-slate-800 block text-2xl my-2">"{customTitle}"</span>
                                        ) : (
                                            <span> tasks and maintaining productivity on <span className="font-bold text-slate-800">SimpleTasks</span></span>
                                        )}.
                                    </p>

                                    <div className="mt-8">
                                        <span className={`inline-block border-2 ${theme.border} ${theme.accent} px-8 py-2 font-cinzel font-bold text-2xl uppercase tracking-widest rounded-full`}>
                                            Level {activeLevel}
                                        </span>
                                    </div>
                                </div>

                                {/* Footer */}
                                <div className="w-full flex justify-between items-end mt-8 pt-8 px-8">
                                    {/* Date */}
                                    <div className="text-center">
                                        <p className="font-playfair text-2xl font-bold text-slate-800 mb-2 border-b border-slate-300 pb-2 w-48 mx-auto">{date}</p>
                                        <p className="font-cinzel text-xs font-bold text-slate-400 uppercase tracking-widest">Date Issued</p>
                                    </div>

                                    {/* Seal */}
                                    <div className="relative -mb-6 mx-8">
                                        <div className={`w-32 h-32 rounded-full ${theme.sealColor} flex items-center justify-center shadow-lg border-4 border-white ring-4 ring-black/5 relative z-20`}>
                                            <div className="w-24 h-24 border border-white/30 rounded-full flex flex-col items-center justify-center text-white">
                                                <Star className="fill-white w-6 h-6 mb-1" />
                                                <span className="font-cinzel font-bold text-xs tracking-wider text-center">OFFICIAL<br />SEAL</span>
                                            </div>
                                        </div>
                                        {/* Ribbons */}
                                        <div className={`absolute -bottom-4 left-1/2 -translate-x-[60%] w-10 h-20 bg-gradient-to-b ${theme.ribbonColor} z-10`} style={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 85%, 0 100%)', transform: 'rotate(15deg)' }}></div>
                                        <div className={`absolute -bottom-4 left-1/2 -translate-x-[40%] w-10 h-20 bg-gradient-to-b ${theme.ribbonColor} z-10`} style={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 85%, 0 100%)', transform: 'rotate(-15deg)' }}></div>
                                    </div>

                                    {/* Signature */}
                                    <div className="text-center">
                                        <div className="font-vibes text-5xl text-slate-800 mb-2 border-b border-slate-300 pb-2 w-48 mx-auto leading-[0.6]">Simple Tasks</div>
                                        <p className="font-cinzel text-xs font-bold text-slate-400 uppercase tracking-widest">Authorized Signature</p>
                                    </div>
                                </div>

                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Mobile Footer Message */}
            <div className="p-4 text-slate-400 text-xs font-medium md:hidden text-center pb-8 no-print">
                <span className="block mb-2">Rotate your device for best view</span>
                <p>Designed by SimpleTasks</p>
            </div>
        </div>

    );
};

export default CertificatePage;
