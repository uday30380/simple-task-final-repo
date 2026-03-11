import React, { useState, useEffect } from 'react';
import { db } from '../utils/firebase';
import { collection, query, orderBy, onSnapshot, doc, getDoc } from 'firebase/firestore';
import { StarIcon, UserIcon, QuoteIcon } from './Icons';
import { useAuth } from '../context/AuthContext';

type TestimonialCategory = 'Higher Official' | 'Club Member' | 'Student';

interface Testimonial {
    id: string;
    name: string;
    role: string;
    quote: string;
    avatarUrl?: string;
    rating: number;
    category?: TestimonialCategory;
    createdAt: any;
}

const Testimonials: React.FC = () => {
    const { user } = useAuth();
    const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
    const [loading, setLoading] = useState(true);
    const [filterCategory, setFilterCategory] = useState<TestimonialCategory | 'All'>('All');

    // Smart Filter: Attempt to set category based on user profile
    useEffect(() => {
        const fetchUserCategory = async () => {
            if (user) {
                try {
                    const userDoc = await getDoc(doc(db, 'users', user.uid));
                    if (userDoc.exists()) {
                        const userData = userDoc.data();
                        // Check if user has a stored field that matches our categories
                        // Assuming 'role' or 'category' field in user doc might match
                        // Or we can map 'plan' to category if needed.
                        // For now, let's look for exact matches or keywords in 'role'
                        const userRole = userData.role || userData.occupation || '';

                        if (userRole.includes('Student')) setFilterCategory('Student');
                        else if (userRole.includes('Official')) setFilterCategory('Higher Official');
                        else if (userRole.includes('Club')) setFilterCategory('Club Member');
                    }
                } catch (error) {
                    console.error("Error fetching user category for smart filter:", error);
                }
            }
        };
        fetchUserCategory();
    }, [user]);

    useEffect(() => {
        const q = query(collection(db, 'testimonials'), orderBy('createdAt', 'desc'));
        const unsubscribe = onSnapshot(q,
            (snapshot) => {
                const data = snapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data()
                })) as Testimonial[];
                setTestimonials(data);
                setLoading(false);
            },
            (error) => {
                console.error("Error fetching testimonials:", error);
                setLoading(false);
            }
        );
        return () => unsubscribe();
    }, []);

    const priorityMap: Record<string, number> = {
        'Higher Official': 1,
        'Club Member': 2,
        'Student': 3
    };

    const getPriority = (category?: string) => priorityMap[category || ''] || 4;

    const filteredTestimonials = (filterCategory === 'All'
        ? testimonials
        : testimonials.filter(t => t.category === filterCategory)
    ).sort((a, b) => {
        // First sort by Priority
        const pA = getPriority(a.category);
        const pB = getPriority(b.category);
        if (pA !== pB) return pA - pB;
        // Then by Date (Newest first)
        return (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0);
    });

    if (loading) {
        return (
            <div className="flex justify-center items-center min-h-[40vh]">
                <div className="relative w-16 h-16">
                    <div className="absolute inset-0 border-4 border-orange-200 rounded-full animate-ping opacity-20"></div>
                    <div className="absolute inset-0 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
                </div>
            </div>
        );
    }

    return (
        <div className="animate-fade-in space-y-10 max-w-[100vw] overflow-hidden py-12">
            {/* Header / Hero */}
            <div className="text-center space-y-4 px-4 relative">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-orange-500/5 rounded-full blur-3xl -z-10 animate-pulse-slow"></div>
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/50 backdrop-blur-md border border-orange-100/50 text-orange-600 font-bold text-[10px] uppercase tracking-widest shadow-sm mb-4">
                    <StarIcon size={12} className="fill-current" /> Community Voices
                </div>
                <h1 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight leading-tight">
                    Trusted by <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-amber-500 relative">
                        Leaders
                        <svg className="absolute w-full h-3 -bottom-1 left-0 text-orange-200 -z-10" viewBox="0 0 100 10" preserveAspectRatio="none">
                            <path d="M0 5 Q 50 10 100 5" stroke="currentColor" strokeWidth="8" fill="none" />
                        </svg>
                    </span>
                </h1>
                <p className="text-slate-500 max-w-2xl mx-auto leading-relaxed font-medium">
                    See what student affairs officials, club leads, and students are saying about the SimpleTasks platform.
                </p>
            </div>

            {/* Filter Tabs */}
            <div className="flex justify-center px-4">
                <div className="flex flex-wrap justify-center gap-2 p-1.5 bg-white/40 backdrop-blur-md border border-white/60 rounded-2xl shadow-xl shadow-slate-200/20">
                    {(['All', 'Higher Official', 'Club Member', 'Student'] as const).map((cat) => (
                        <button
                            key={cat}
                            onClick={() => setFilterCategory(cat)}
                            className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all duration-300 relative overflow-hidden group ${filterCategory === cat
                                ? 'text-white shadow-lg shadow-orange-500/25 scale-105'
                                : 'text-slate-500 hover:text-slate-700 hover:bg-white/50'
                                }`}
                        >
                            {filterCategory === cat && (
                                <div className="absolute inset-0 bg-gradient-to-r from-orange-500 to-amber-500"></div>
                            )}
                            <span className="relative z-10">{cat}</span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Testimonials Horizontal Scroll (One Line) */}
            <div className="relative w-full group/slider">
                {/* Gradient Masks */}
                <div className="absolute left-0 top-0 bottom-0 w-12 md:w-32 bg-gradient-to-r from-[#f8fafc] to-transparent z-10 pointer-events-none"></div>
                <div className="absolute right-0 top-0 bottom-0 w-12 md:w-32 bg-gradient-to-l from-[#f8fafc] to-transparent z-10 pointer-events-none"></div>

                <div
                    className="flex gap-6 overflow-x-auto pb-12 pt-4 px-4 md:px-12 snap-x snap-mandatory scrollbar-hide"
                    style={{ scrollBehavior: 'smooth' }}
                >
                    {filteredTestimonials.map((item, index) => (
                        <div
                            key={item.id}
                            className="flex-shrink-0 w-[90vw] md:w-[450px] snap-center"
                            style={{ animationDelay: `${index * 100}ms` }}
                        >
                            <div className="bg-white rounded-[2rem] p-8 border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_20px_40px_rgb(249,115,22,0.1)] transition-all duration-500 group h-full flex flex-col relative overflow-hidden hover:-translate-y-2">

                                {/* Decor Gradients */}
                                <div className={`absolute top-0 right-0 w-32 h-32 rounded-bl-full bg-gradient-to-bl opacity-10 transition-transform duration-500 group-hover:scale-150 ${item.category === 'Higher Official' ? 'from-purple-500 to-transparent' :
                                        item.category === 'Club Member' ? 'from-emerald-500 to-transparent' :
                                            'from-blue-500 to-transparent'
                                    }`}></div>

                                {/* Quote Icon */}
                                <div className="absolute top-6 right-6 text-slate-100 group-hover:text-amber-500/20 transition-colors duration-500">
                                    <QuoteIcon size={48} className="fill-current rotate-180" />
                                </div>

                                {/* Card Header */}
                                <div className="flex items-center gap-4 mb-6 relative z-10">
                                    <div className="w-16 h-16 rounded-2xl p-1 bg-white shadow-lg overflow-hidden flex-shrink-0 group-hover:ring-4 ring-orange-100 transition-all duration-500">
                                        {item.avatarUrl ? (
                                            <img src={item.avatarUrl} alt={item.name} className="w-full h-full object-cover rounded-xl" />
                                        ) : (
                                            <div className="w-full h-full bg-slate-50 flex items-center justify-center rounded-xl text-slate-300">
                                                <UserIcon size={28} />
                                            </div>
                                        )}
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-slate-800 text-xl leading-tight group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-orange-600 group-hover:to-amber-600 transition-all">
                                            {item.name}
                                        </h4>
                                        <div className="flex flex-col items-start mt-1">
                                            <span className="text-[11px] font-black text-slate-400 uppercase tracking-widest">{item.role}</span>
                                            {item.category && (
                                                <span className={`text-[10px] px-2 py-0.5 rounded-md font-bold mt-1 inline-block ${item.category === 'Higher Official' ? 'bg-purple-100 text-purple-600' :
                                                        item.category === 'Club Member' ? 'bg-emerald-100 text-emerald-600' :
                                                            'bg-blue-100 text-blue-600'
                                                    }`}>
                                                    {item.category}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Quote Body */}
                                <div className="flex-1 relative z-10">
                                    {/* 5 Star Rating */}
                                    <div className="flex gap-1 mb-4">
                                        {[...Array(5)].map((_, i) => (
                                            <StarIcon key={i} size={14} className={i < item.rating ? "text-amber-400 fill-current" : "text-slate-200"} />
                                        ))}
                                    </div>

                                    <div className="relative pl-4 border-l-2 border-orange-100 group-hover:border-orange-500/50 transition-colors">
                                        <p className="text-slate-600 text-lg leading-relaxed font-medium italic">
                                            "{item.quote}"
                                        </p>
                                    </div>
                                </div>

                                {/* Date Footer */}
                                <div className="mt-8 pt-6 border-t border-slate-50 flex justify-end">
                                    <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">
                                        {item.createdAt?.seconds ? new Date(item.createdAt.seconds * 1000).toLocaleDateString() : 'Recently'}
                                    </span>
                                </div>

                            </div>
                        </div>
                    ))}

                    {/* Add New Placeholder / CTA at end of scroll */}
                    <div className="flex-shrink-0 w-[50px] md:w-[100px] flex items-center justify-center">
                        {/* Padding to allow last item to be fully seen */}
                    </div>

                </div>
            </div>

            {filteredTestimonials.length === 0 && (
                <div className="text-center py-12 px-4">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-slate-50 rounded-full mb-4">
                        <QuoteIcon size={24} className="text-slate-300" />
                    </div>
                    <p className="text-slate-500 font-medium">No stories found for this category.</p>
                </div>
            )}
        </div>
    );
};

export default Testimonials;
