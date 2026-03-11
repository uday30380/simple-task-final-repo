import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Medal, LockIcon, Download, Share2, Search, Grid3x3, List, Trophy, TrendingUp, Calendar, Clock, Star, Sparkles, Award, Target, Zap, X, Link as LinkIcon, Check } from 'lucide-react';
import { View } from '../types';
import confetti from 'canvas-confetti';

interface CertificatesPageProps {
    onNavigate?: (view: View, params?: any) => void;
}

interface Certificate {
    type: string;
    level: number;
    label: string;
    color: string;
    shadow: string;
    rarity: 'Common' | 'Rare' | 'Epic' | 'Legendary';
    description: string;
    requirements: string;
    icon: typeof Medal;
    unlockDate?: Date;
    category: string;
    taskCountRequirement: number;
}

const CertificatesPage: React.FC<CertificatesPageProps> = ({ onNavigate }) => {
    const { userStats, user } = useAuth();
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
    const [searchQuery, setSearchQuery] = useState('');
    const [filterStatus, setFilterStatus] = useState<'all' | 'unlocked' | 'locked'>('all');
    const [sortBy, setSortBy] = useState<'level' | 'rarity' | 'date'>('level');
    const [selectedCertificate, setSelectedCertificate] = useState<Certificate | null>(null);
    const [showConfetti, setShowConfetti] = useState(false);
    const [copiedUrl, setCopiedUrl] = useState<string | null>(null);

    // Stable timestamp for calculations
    const [now] = useState(() => Date.now());

    const certificates = React.useMemo<Certificate[]>(() => [
        {
            type: 'bronze',
            level: 2,
            label: 'Bronze Starter',
            color: 'from-orange-300 to-amber-600',
            shadow: 'shadow-orange-500/20',
            rarity: 'Common',
            description: 'Your first step into productivity excellence',
            requirements: 'Complete 10 tasks OR reach Level 2',
            icon: Medal,
            category: 'Starter',
            taskCountRequirement: 10,
            unlockDate: (userStats?.level || 1) >= 2 || (userStats?.taskCount || 0) >= 10 ? new Date(now - 7 * 24 * 60 * 60 * 1000) : undefined
        },
        {
            type: 'silver',
            level: 5,
            label: 'Silver Performer',
            color: 'from-slate-300 to-slate-500',
            shadow: 'shadow-slate-500/20',
            rarity: 'Rare',
            description: 'Consistent effort leads to silver success',
            requirements: 'Complete 50 tasks OR reach Level 5',
            icon: Award,
            category: 'Performer',
            taskCountRequirement: 50,
            unlockDate: (userStats?.level || 1) >= 5 || (userStats?.taskCount || 0) >= 50 ? new Date(now - 5 * 24 * 60 * 60 * 1000) : undefined
        },
        {
            type: 'gold',
            level: 10,
            label: 'Gold Achiever',
            color: 'from-yellow-300 to-amber-500',
            shadow: 'shadow-yellow-500/20',
            rarity: 'Epic',
            description: 'Golden standard of task management',
            requirements: 'Complete 100 tasks OR reach Level 10',
            icon: Trophy,
            category: 'Achiever',
            taskCountRequirement: 100,
            unlockDate: (userStats?.level || 1) >= 10 || (userStats?.taskCount || 0) >= 100 ? new Date(now - 3 * 24 * 60 * 60 * 1000) : undefined
        },
        {
            type: 'platinum',
            level: 15,
            label: 'Platinum Elite',
            color: 'from-indigo-300 to-purple-500',
            shadow: 'shadow-purple-500/20',
            rarity: 'Epic',
            description: 'Elite status in productivity mastery',
            requirements: 'Complete 200 tasks OR reach Level 15',
            icon: Star,
            category: 'Elite',
            taskCountRequirement: 200,
            unlockDate: (userStats?.level || 1) >= 15 || (userStats?.taskCount || 0) >= 200 ? new Date(now - 2 * 24 * 60 * 60 * 1000) : undefined
        },
        {
            type: 'diamond',
            level: 20,
            label: 'Diamond Master',
            color: 'from-cyan-300 to-blue-600',
            shadow: 'shadow-blue-500/20',
            rarity: 'Legendary',
            description: 'The pinnacle of task mastery',
            requirements: 'Complete 500 tasks OR reach Level 20',
            icon: Sparkles,
            category: 'Master',
            taskCountRequirement: 500,
            unlockDate: (userStats?.level || 1) >= 20 || (userStats?.taskCount || 0) >= 500 ? new Date(now - 1 * 24 * 60 * 60 * 1000) : undefined
        },
        {
            type: 'mythic',
            level: 30,
            label: 'Mythic Legend',
            color: 'from-rose-400 via-fuchsia-500 to-indigo-500',
            shadow: 'shadow-fuchsia-500/30',
            rarity: 'Legendary',
            description: 'Legendary achievement beyond imagination',
            requirements: 'Complete 1000 tasks OR reach Level 30',
            icon: Zap,
            category: 'Legend',
            taskCountRequirement: 1000,
            unlockDate: (userStats?.level || 1) >= 30 || (userStats?.taskCount || 0) >= 1000 ? new Date(now) : undefined
        }
    ], [userStats, now]);

    const unlockedCertificates = certificates.filter(cert => (userStats?.level || 1) >= cert.level || (userStats?.taskCount || 0) >= cert.taskCountRequirement);
    const completionPercentage = Math.round((unlockedCertificates.length / certificates.length) * 100);

    // Calculate next milestone
    const nextCertificate = certificates.find(cert => (userStats?.level || 1) < cert.level && (userStats?.taskCount || 0) < cert.taskCountRequirement);
    const levelsToNext = nextCertificate ? Math.max(0, nextCertificate.level - (userStats?.level || 1)) : 0;

    // Filter and sort certificates
    const filteredCertificates = certificates
        .filter(cert => {
            const matchesSearch = cert.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
                cert.description.toLowerCase().includes(searchQuery.toLowerCase());
            const isUnlocked = (userStats?.level || 1) >= cert.level || (userStats?.taskCount || 0) >= cert.taskCountRequirement;
            const matchesFilter = filterStatus === 'all' ||
                (filterStatus === 'unlocked' && isUnlocked) ||
                (filterStatus === 'locked' && !isUnlocked);
            return matchesSearch && matchesFilter;
        })
        .sort((a, b) => {
            if (sortBy === 'level') return a.level - b.level;
            if (sortBy === 'rarity') {
                const rarityOrder = { 'Common': 1, 'Rare': 2, 'Epic': 3, 'Legendary': 4 };
                return rarityOrder[a.rarity] - rarityOrder[b.rarity];
            }
            if (sortBy === 'date') {
                if (!a.unlockDate) return 1;
                if (!b.unlockDate) return -1;
                return b.unlockDate.getTime() - a.unlockDate.getTime();
            }
            return 0;
        });

    // Trigger confetti for newly viewed unlocked certificates
    useEffect(() => {
        if (showConfetti) {
            confetti({
                particleCount: 100,
                spread: 70,
                origin: { y: 0.6 }
            });
            setTimeout(() => setShowConfetti(false), 1000);
        }
    }, [showConfetti]);

    const handleCertificateClick = (cert: Certificate) => {
        const isUnlocked = (userStats?.level || 1) >= cert.level || (userStats?.taskCount || 0) >= cert.taskCountRequirement;
        if (isUnlocked) {
            setSelectedCertificate(cert);
            setShowConfetti(true);
        }
    };

    const generateCertificateUrl = (cert: Certificate): string => {
        const baseUrl = window.location.origin;
        const userId = user?.uid || 'guest';
        // Create a unique URL for this certificate
        const certId = `${userId}-${cert.type}-${cert.level}`;
        return `${baseUrl}/#/certificate/${certId}?type=${cert.type}&level=${cert.level}&user=${encodeURIComponent(user?.displayName || 'User')}`;
    };

    const downloadCertificate = (cert: Certificate) => {
        // Navigate to certificate page for download
        if (onNavigate) {
            onNavigate('certificate', { type: cert.type, level: cert.level });
        }
    };

    const copyPublicUrl = async (cert: Certificate, e: React.MouseEvent) => {
        e.stopPropagation();
        const url = generateCertificateUrl(cert);
        try {
            await navigator.clipboard.writeText(url);
            setCopiedUrl(cert.type);
            setTimeout(() => setCopiedUrl(null), 2000);
        } catch (error) {
            console.error('Failed to copy URL:', error);
        }
    };

    const shareCertificate = (cert: Certificate) => {
        const url = generateCertificateUrl(cert);
        if (navigator.share) {
            navigator.share({
                title: `${cert.label} Certificate`,
                text: `I just earned the ${cert.label} certificate! 🏆`,
                url: url
            }).catch(() => {
                // Fallback: copy to clipboard
                navigator.clipboard.writeText(url);
            });
        } else {
            navigator.clipboard.writeText(url);
        }
    };

    const getRarityColor = (rarity: string) => {
        switch (rarity) {
            case 'Common': return 'text-slate-600 bg-slate-100';
            case 'Rare': return 'text-blue-600 bg-blue-100';
            case 'Epic': return 'text-purple-600 bg-purple-100';
            case 'Legendary': return 'text-amber-600 bg-amber-100';
            default: return 'text-slate-600 bg-slate-100';
        }
    };

    const calculateProgress = (cert: Certificate) => {
        const currentLevel = userStats?.level || 1;
        const currentTasks = userStats?.taskCount || 0;

        const levelProgress = Math.min(100, (currentLevel / cert.level) * 100);
        const taskProgress = Math.min(100, (currentTasks / cert.taskCountRequirement) * 100);

        // Since it's an OR condition, show the higher of the two progresses
        return Math.round(Math.max(levelProgress, taskProgress));
    };

    return (
        <div className="animate-fade-in w-full max-w-7xl mx-auto p-4 md:p-8 pb-32">
            {/* Sticky Header with Stats */}
            <div className="sticky top-0 z-30 bg-white/80 backdrop-blur-xl rounded-[2.5rem] mb-8 shadow-xl border border-white/50">
                <div className="p-6 md:p-8">
                    <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
                        {/* Title Section */}
                        <div className="flex items-center gap-4">
                            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center shadow-lg shadow-orange-500/30 animate-pulse-slow">
                                <Trophy className="text-white fill-current" size={32} />
                            </div>
                            <div>
                                <h1 className="text-3xl md:text-4xl font-black text-slate-800 tracking-tight">Official Certificates</h1>
                                <p className="text-sm text-slate-500 font-medium mt-1">Unlock achievements by leveling up</p>
                            </div>
                        </div>

                        {/* Quick Stats */}
                        <div className="flex flex-wrap items-center gap-3">
                            <div className="px-4 py-2 rounded-xl bg-orange-50 text-orange-600 font-bold text-sm border border-orange-100 flex items-center gap-2">
                                <Target size={16} />
                                Level {userStats?.level || 1}
                            </div>
                            <div className="px-4 py-2 rounded-xl bg-emerald-50 text-emerald-600 font-bold text-sm border border-emerald-100 flex items-center gap-2">
                                <Trophy size={16} />
                                {unlockedCertificates.length}/{certificates.length}
                            </div>
                            <div className="px-4 py-2 rounded-xl bg-purple-50 text-purple-600 font-bold text-sm border border-purple-100 flex items-center gap-2">
                                <TrendingUp size={16} />
                                {completionPercentage}%
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Progress Dashboard */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                {/* Total Certificates */}
                <div className="bg-gradient-to-br from-orange-50 to-amber-50 rounded-[2rem] p-6 border border-orange-100 relative overflow-hidden group hover:shadow-lg transition-shadow">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/10 rounded-full blur-2xl"></div>
                    <div className="relative z-10">
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-12 h-12 rounded-xl bg-orange-500 flex items-center justify-center">
                                <Award className="text-white" size={24} />
                            </div>
                            <span className="text-3xl font-black text-orange-600">{unlockedCertificates.length}</span>
                        </div>
                        <h3 className="text-sm font-bold text-slate-600 uppercase tracking-wide">Certificates Earned</h3>
                        <p className="text-xs text-slate-500 mt-1">Out of {certificates.length} total</p>
                    </div>
                </div>

                {/* Next Milestone */}
                <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-[2rem] p-6 border border-blue-100 relative overflow-hidden group hover:shadow-lg transition-shadow">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-2xl"></div>
                    <div className="relative z-10">
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-12 h-12 rounded-xl bg-blue-500 flex items-center justify-center">
                                <Target className="text-white" size={24} />
                            </div>
                            <span className="text-3xl font-black text-blue-600">{levelsToNext}</span>
                        </div>
                        <h3 className="text-sm font-bold text-slate-600 uppercase tracking-wide">Levels to Next</h3>
                        <p className="text-xs text-slate-500 mt-1">{nextCertificate?.label || 'All unlocked!'}</p>
                    </div>
                </div>

                {/* Completion Rate */}
                <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-[2rem] p-6 border border-purple-100 relative overflow-hidden group hover:shadow-lg transition-shadow">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full blur-2xl"></div>
                    <div className="relative z-10">
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-12 h-12 rounded-xl bg-purple-500 flex items-center justify-center">
                                <TrendingUp className="text-white" size={24} />
                            </div>
                            <span className="text-3xl font-black text-purple-600">{completionPercentage}%</span>
                        </div>
                        <h3 className="text-sm font-bold text-slate-600 uppercase tracking-wide">Completion Rate</h3>
                        <div className="w-full bg-purple-200 rounded-full h-2 mt-2">
                            <div
                                className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full transition-all duration-1000"
                                style={{ width: `${completionPercentage}%` }}
                            ></div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Controls Bar */}
            <div className="bg-white rounded-[2rem] p-4 md:p-6 shadow-lg border border-slate-100 mb-8">
                <div className="flex flex-col md:flex-row items-stretch md:items-center gap-4">
                    {/* Search */}
                    <div className="flex-1 relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                        <input
                            type="text"
                            placeholder="Search certificates..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent font-medium text-sm"
                        />
                    </div>

                    {/* Filter */}
                    <select
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value as any)}
                        className="px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 font-medium text-sm cursor-pointer"
                    >
                        <option value="all">All Certificates</option>
                        <option value="unlocked">Unlocked Only</option>
                        <option value="locked">Locked Only</option>
                    </select>

                    {/* Sort */}
                    <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value as any)}
                        className="px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 font-medium text-sm cursor-pointer"
                    >
                        <option value="level">Sort by Level</option>
                        <option value="rarity">Sort by Rarity</option>
                        <option value="date">Sort by Date</option>
                    </select>

                    {/* View Mode Toggle */}
                    <div className="flex items-center gap-2 bg-slate-50 p-1 rounded-xl border border-slate-200">
                        <button
                            onClick={() => setViewMode('grid')}
                            className={`p-2 rounded-lg transition-all ${viewMode === 'grid' ? 'bg-white shadow-sm text-orange-600' : 'text-slate-400 hover:text-slate-600'}`}
                        >
                            <Grid3x3 size={20} />
                        </button>
                        <button
                            onClick={() => setViewMode('list')}
                            className={`p-2 rounded-lg transition-all ${viewMode === 'list' ? 'bg-white shadow-sm text-orange-600' : 'text-slate-400 hover:text-slate-600'}`}
                        >
                            <List size={20} />
                        </button>
                    </div>
                </div>
            </div>

            {/* Certificates Grid/List */}
            <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' : 'space-y-4'}>
                {filteredCertificates.map((cert, index) => {
                    const isUnlocked = (userStats?.level || 1) >= cert.level || (userStats?.taskCount || 0) >= cert.taskCountRequirement;
                    const progress = calculateProgress(cert);
                    const Icon = cert.icon;

                    return (
                        <div
                            key={index}
                            onClick={() => handleCertificateClick(cert)}
                            className={`relative group rounded-[2rem] p-6 border-2 transition-all duration-300 ${isUnlocked
                                ? `bg-white border-slate-100 hover:border-orange-200 hover:shadow-2xl ${cert.shadow} hover:-translate-y-2 cursor-pointer`
                                : 'bg-slate-50 border-slate-200 opacity-70 cursor-not-allowed'
                                } ${viewMode === 'list' ? 'flex items-center gap-6' : ''}`}
                        >
                            {/* Background Gradient */}
                            {isUnlocked && (
                                <div className={`absolute inset-0 bg-gradient-to-br ${cert.color} opacity-0 group-hover:opacity-10 transition-opacity duration-300 rounded-[1.9rem]`}></div>
                            )}

                            {/* Progress Ring (Grid View Only) */}
                            {viewMode === 'grid' && !isUnlocked && (
                                <div className="absolute top-4 right-4">
                                    <svg className="w-12 h-12 transform -rotate-90">
                                        <circle cx="24" cy="24" r="20" stroke="#e2e8f0" strokeWidth="4" fill="none" />
                                        <circle
                                            cx="24"
                                            cy="24"
                                            r="20"
                                            stroke="#f97316"
                                            strokeWidth="4"
                                            fill="none"
                                            strokeDasharray={`${2 * Math.PI * 20}`}
                                            strokeDashoffset={`${2 * Math.PI * 20 * (1 - progress / 100)}`}
                                            className="transition-all duration-1000"
                                        />
                                    </svg>
                                    <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-slate-600">
                                        {Math.round(progress)}%
                                    </span>
                                </div>
                            )}

                            <div className={`relative z-10 ${viewMode === 'list' ? 'flex items-center gap-6 flex-1' : 'flex flex-col items-center text-center space-y-4'}`}>
                                {/* Icon */}
                                <div className={`${isUnlocked ? `bg-gradient-to-br ${cert.color}` : 'bg-slate-200/50'} ${viewMode === 'list' ? 'w-16 h-16' : 'w-24 h-24'} rounded-2xl flex items-center justify-center shadow-lg transition-transform group-hover:scale-110 duration-500 shrink-0`}>
                                    {isUnlocked ? (
                                        <Icon size={viewMode === 'list' ? 32 : 48} className="text-white fill-current" />
                                    ) : (
                                        <LockIcon size={viewMode === 'list' ? 28 : 40} className="text-slate-400" />
                                    )}
                                </div>

                                {/* Content */}
                                <div className={viewMode === 'list' ? 'flex-1' : ''}>
                                    <div className="flex items-center gap-2 mb-2 justify-center">
                                        <h3 className={`${viewMode === 'list' ? 'text-xl' : 'text-2xl'} font-black ${isUnlocked ? 'text-slate-800 group-hover:text-slate-900' : 'text-slate-400'}`}>
                                            {cert.label}
                                        </h3>
                                        <span className={`text-xs font-bold px-2 py-1 rounded-full ${getRarityColor(cert.rarity)}`}>
                                            {cert.rarity}
                                        </span>
                                    </div>
                                    <p className={`text-sm ${isUnlocked ? 'text-slate-600' : 'text-slate-400'} mb-2`}>
                                        {cert.description}
                                    </p>
                                    <p className="text-xs font-bold text-slate-500 flex items-center gap-1 justify-center">
                                        <Target size={12} />
                                        Level {cert.level}+
                                    </p>

                                    {/* Unlock Status */}
                                    <div className="mt-4">
                                        {isUnlocked ? (
                                            <div className="space-y-2">
                                                <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-100 text-emerald-700 text-xs font-bold">
                                                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                                    </svg>
                                                    Unlocked
                                                </span>
                                                {cert.unlockDate && (
                                                    <p className="text-xs text-slate-400 flex items-center gap-1 justify-center">
                                                        <Calendar size={12} />
                                                        {cert.unlockDate.toLocaleDateString()}
                                                    </p>
                                                )}
                                                <div className="flex items-center gap-2 justify-center pt-2 flex-wrap">
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            downloadCertificate(cert);
                                                        }}
                                                        className="px-3 py-1.5 bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold rounded-lg transition-colors flex items-center gap-1"
                                                        title="View Certificate"
                                                    >
                                                        <Download size={14} />
                                                        View
                                                    </button>
                                                    <button
                                                        onClick={(e) => copyPublicUrl(cert, e)}
                                                        className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all flex items-center gap-1 ${copiedUrl === cert.type
                                                            ? 'bg-emerald-500 text-white'
                                                            : 'bg-blue-100 hover:bg-blue-200 text-blue-700'
                                                            }`}
                                                        title="Copy Public URL"
                                                    >
                                                        {copiedUrl === cert.type ? (
                                                            <>
                                                                <Check size={14} />
                                                                Copied!
                                                            </>
                                                        ) : (
                                                            <>
                                                                <LinkIcon size={14} />
                                                                Copy URL
                                                            </>
                                                        )}
                                                    </button>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="space-y-2">
                                                <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-200 text-slate-500 text-xs font-bold">
                                                    <LockIcon size={12} />
                                                    Locked
                                                </span>
                                                <p className="text-xs text-slate-400 flex items-center gap-1 justify-center">
                                                    <Clock size={12} />
                                                    {Math.max(0, cert.level - (userStats?.level || 1))} levels • {Math.max(0, cert.taskCountRequirement - (userStats?.taskCount || 0))} tasks to go
                                                </p>
                                                {/* Progress Bar */}
                                                <div className="w-full bg-slate-200 rounded-full h-1.5 mt-2">
                                                    <div
                                                        className="bg-gradient-to-r from-orange-500 to-amber-500 h-1.5 rounded-full transition-all duration-1000"
                                                        style={{ width: `${progress}%` }}
                                                    ></div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Empty State */}
            {filteredCertificates.length === 0 && (
                <div className="text-center py-16">
                    <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Search className="text-slate-400" size={40} />
                    </div>
                    <h3 className="text-xl font-bold text-slate-600 mb-2">No certificates found</h3>
                    <p className="text-slate-400">Try adjusting your search or filters</p>
                </div>
            )}

            {/* Info Section */}
            <div className="mt-12 bg-gradient-to-r from-orange-50 to-amber-50 rounded-[2rem] p-8 border border-orange-100">
                <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-orange-500 flex items-center justify-center shrink-0">
                        <Sparkles className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h4 className="text-lg font-black text-slate-800 mb-2">How to Unlock Certificates</h4>
                        <p className="text-slate-600 font-medium leading-relaxed mb-4">
                            Complete tasks to earn XP and level up. Each certificate unlocks at specific levels.
                            Once unlocked, you can view, download, and share your achievements!
                        </p>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                            <div className="flex items-start gap-3">
                                <div className="w-8 h-8 rounded-lg bg-orange-100 flex items-center justify-center shrink-0">
                                    <Target size={16} className="text-orange-600" />
                                </div>
                                <div>
                                    <h5 className="font-bold text-sm text-slate-700">Complete Tasks</h5>
                                    <p className="text-xs text-slate-500">Earn XP by finishing tasks</p>
                                </div>
                            </div>
                            <div className="flex items-start gap-3">
                                <div className="w-8 h-8 rounded-lg bg-orange-100 flex items-center justify-center shrink-0">
                                    <TrendingUp size={16} className="text-orange-600" />
                                </div>
                                <div>
                                    <h5 className="font-bold text-sm text-slate-700">Level Up</h5>
                                    <p className="text-xs text-slate-500">Reach required levels</p>
                                </div>
                            </div>
                            <div className="flex items-start gap-3">
                                <div className="w-8 h-8 rounded-lg bg-orange-100 flex items-center justify-center shrink-0">
                                    <Trophy size={16} className="text-orange-600" />
                                </div>
                                <div>
                                    <h5 className="font-bold text-sm text-slate-700">Unlock & Share</h5>
                                    <p className="text-xs text-slate-500">Celebrate your achievements</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Certificate Detail Modal */}
            {selectedCertificate && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setSelectedCertificate(null)}>
                    <div className="bg-white rounded-[2rem] p-8 max-w-2xl w-full shadow-2xl animate-fade-in" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-start justify-between mb-6">
                            <div className="flex items-center gap-4">
                                <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${selectedCertificate.color} flex items-center justify-center shadow-lg`}>
                                    <selectedCertificate.icon size={32} className="text-white fill-current" />
                                </div>
                                <div>
                                    <h2 className="text-3xl font-black text-slate-800">{selectedCertificate.label}</h2>
                                    <span className={`text-xs font-bold px-2 py-1 rounded-full ${getRarityColor(selectedCertificate.rarity)} inline-block mt-1`}>
                                        {selectedCertificate.rarity}
                                    </span>
                                </div>
                            </div>
                            <button onClick={() => setSelectedCertificate(null)} className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
                                <X size={24} className="text-slate-400" />
                            </button>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <h3 className="text-sm font-bold text-slate-600 uppercase tracking-wide mb-2">Description</h3>
                                <p className="text-slate-700">{selectedCertificate.description}</p>
                            </div>

                            <div>
                                <h3 className="text-sm font-bold text-slate-600 uppercase tracking-wide mb-2">Requirements</h3>
                                <p className="text-slate-700">{selectedCertificate.requirements}</p>
                            </div>

                            {selectedCertificate.unlockDate && (
                                <div>
                                    <h3 className="text-sm font-bold text-slate-600 uppercase tracking-wide mb-2">Unlocked On</h3>
                                    <p className="text-slate-700 flex items-center gap-2">
                                        <Calendar size={16} />
                                        {selectedCertificate.unlockDate.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                                    </p>
                                </div>
                            )}

                            <div className="space-y-3 pt-4">
                                <div className="flex gap-3">
                                    <button
                                        onClick={() => downloadCertificate(selectedCertificate)}
                                        className="flex-1 py-3 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl transition-colors flex items-center justify-center gap-2"
                                    >
                                        <Download size={20} />
                                        View Full Certificate
                                    </button>
                                    <button
                                        onClick={() => shareCertificate(selectedCertificate)}
                                        className="flex-1 py-3 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold rounded-xl transition-colors flex items-center justify-center gap-2"
                                    >
                                        <Share2 size={20} />
                                        Share
                                    </button>
                                </div>
                                <button
                                    onClick={(e) => copyPublicUrl(selectedCertificate, e as any)}
                                    className={`w-full py-3 font-bold rounded-xl transition-all flex items-center justify-center gap-2 ${copiedUrl === selectedCertificate.type
                                        ? 'bg-emerald-500 text-white'
                                        : 'bg-blue-100 hover:bg-blue-200 text-blue-700'
                                        }`}
                                >
                                    {copiedUrl === selectedCertificate.type ? (
                                        <>
                                            <Check size={20} />
                                            Public URL Copied to Clipboard!
                                        </>
                                    ) : (
                                        <>
                                            <LinkIcon size={20} />
                                            Copy Public Certificate URL
                                        </>
                                    )}
                                </button>
                                <p className="text-xs text-slate-500 text-center">
                                    Share this URL to let anyone view your certificate directly in their browser
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CertificatesPage;
