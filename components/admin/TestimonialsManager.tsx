import React, { useState, useEffect } from 'react';
import { db } from '../../utils/firebase';
import { collection, addDoc, deleteDoc, doc, onSnapshot, query, orderBy, serverTimestamp, updateDoc } from 'firebase/firestore';
import { TrashIcon, PlusIcon, StarIcon, UserIcon, MessageIcon } from '../Icons';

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

const TestimonialsManager: React.FC = () => {
    const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
    const [loading, setLoading] = useState(true);
    const [isAdding, setIsAdding] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [filterCategory, setFilterCategory] = useState<TestimonialCategory | 'All'>('All');

    // Form State
    const [name, setName] = useState('');
    const [role, setRole] = useState('');
    const [quote, setQuote] = useState('');
    const [avatarUrl, setAvatarUrl] = useState('');
    const [rating, setRating] = useState(5);
    const [category, setCategory] = useState<TestimonialCategory>('Student');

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

    const handleAddOrUpdateTestimonial = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim() || !quote.trim()) return;
        setSubmitting(true);

        try {
            const data = {
                name,
                role,
                quote,
                avatarUrl,
                rating,
                category,
                // Only update timestamp on create, or update updatedAt on edit? 
                // Let's keep original createdAt for sorting, maybe add updatedAt.
                ...(editingId ? { updatedAt: serverTimestamp() } : { createdAt: serverTimestamp() })
            };

            if (editingId) {
                await updateDoc(doc(db, 'testimonials', editingId), data);
            } else {
                await addDoc(collection(db, 'testimonials'), data);
            }

            setIsAdding(false);
            setEditingId(null);
            resetForm();
        } catch (error) {
            console.error("Error saving testimonial:", error);
        } finally {
            setSubmitting(false);
        }
    };

    const handleEdit = (item: Testimonial) => {
        setEditingId(item.id);
        setName(item.name);
        setRole(item.role);
        setQuote(item.quote);
        setAvatarUrl(item.avatarUrl || '');
        setRating(item.rating);
        setCategory(item.category || 'Student');
        setIsAdding(false); // Switch to edit mode view if separate, but here we share the form
        window.scrollTo({ top: 0, behavior: 'smooth' }); // Scroll to form
    };

    const handleDelete = async (id: string) => {
        if (window.confirm('Are you sure you want to delete this testimonial?')) {
            try {
                await deleteDoc(doc(db, 'testimonials', id));
            } catch (error) {
                console.error("Error deleting testimonial:", error);
            }
        }
    };

    const resetForm = () => {
        setName('');
        setRole('');
        setQuote('');
        setAvatarUrl('');
        setRating(5);
        setCategory('Student');
    };

    const filteredTestimonials = filterCategory === 'All'
        ? testimonials
        : testimonials.filter(t => t.category === filterCategory);

    return (
        <div className="space-y-8 animate-fade-in">
            {/* Header */}
            <div className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-xl shadow-slate-200/50 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-r from-orange-500/5 to-amber-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>

                <div>
                    <h2 className="text-3xl font-black text-slate-800 tracking-tight mb-2">Testimonials</h2>
                    <p className="text-slate-500 font-medium">Manage user feedback and success stories.</p>
                </div>

                <div className="flex gap-4">
                    <button
                        onClick={() => setIsAdding(true)}
                        className="px-6 py-3 bg-slate-900 text-white rounded-2xl font-bold flex items-center gap-2 hover:bg-slate-800 transition-all shadow-lg shadow-slate-900/20 active:scale-95 z-10"
                    >
                        <PlusIcon size={20} /> Add New
                    </button>
                </div>
            </div>

            {/* Filter Tabs */}
            <div className="flex flex-wrap justify-center gap-2">
                {(['All', 'Higher Official', 'Club Member', 'Student'] as const).map((cat) => (
                    <button
                        key={cat}
                        onClick={() => setFilterCategory(cat)}
                        className={`px-4 py-2 rounded-xl text-sm font-bold transition-all border ${filterCategory === cat
                                ? 'bg-orange-500 text-white border-orange-500 shadow-md shadow-orange-500/30'
                                : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'
                            }`}
                    >
                        {cat}
                    </button>
                ))}
            </div>

            {/* Add/Edit Form */}
            {(isAdding || editingId) && (
                <div className="bg-white rounded-[2.5rem] p-8 border-2 border-orange-100 shadow-xl animate-fade-in-up md:max-w-2xl mx-auto relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-orange-400 to-amber-500"></div>

                    <h3 className="text-xl font-black text-slate-800 mb-6 flex items-center gap-2">
                        <MessageIcon className="text-orange-500" /> {editingId ? 'Edit Testimonial' : 'New Testimonial'}
                    </h3>

                    <form onSubmit={handleAddOrUpdateTestimonial} className="space-y-5">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div>
                                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Category</label>
                                <select
                                    value={category}
                                    onChange={(e) => setCategory(e.target.value as TestimonialCategory)}
                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 font-bold text-slate-700 focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 transition-all cursor-pointer"
                                >
                                    <option value="Higher Official">Higher Official</option>
                                    <option value="Club Member">Club Member</option>
                                    <option value="Student">Student</option>
                                </select>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div>
                                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Name</label>
                                <input
                                    type="text"
                                    value={name}
                                    onChange={e => setName(e.target.value)}
                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 font-bold text-slate-700 focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 transition-all"
                                    placeholder="Jane Doe"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Role (Optional)</label>
                                <input
                                    type="text"
                                    value={role}
                                    onChange={e => setRole(e.target.value)}
                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 font-bold text-slate-700 focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 transition-all"
                                    placeholder="Student, Designer, etc."
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Image URL (Optional)</label>
                            <input
                                type="url"
                                value={avatarUrl}
                                onChange={e => setAvatarUrl(e.target.value)}
                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 font-bold text-slate-700 focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 transition-all"
                                placeholder="https://example.com/image.jpg"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Quote</label>
                            <textarea
                                value={quote}
                                onChange={e => setQuote(e.target.value)}
                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 font-bold text-slate-700 focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 transition-all h-32 resize-none"
                                placeholder="What did they say?"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Rating</label>
                            <div className="flex gap-2">
                                {[1, 2, 3, 4, 5].map(star => (
                                    <button
                                        type="button"
                                        key={star}
                                        onClick={() => setRating(star)}
                                        className={`p-2 rounded-lg transition-colors ${rating >= star ? 'text-amber-400' : 'text-slate-200'}`}
                                    >
                                        <StarIcon className="fill-current" size={24} />
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="flex gap-3 pt-4">
                            <button
                                type="submit"
                                disabled={submitting}
                                className="flex-1 bg-orange-500 hover:bg-orange-600 text-white py-3 rounded-xl font-bold transition-all shadow-lg shadow-orange-500/30 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {submitting ? 'Saving...' : (editingId ? 'Update Testimonial' : 'Publish Testimonial')}
                            </button>
                            <button
                                type="button"
                                onClick={() => { setIsAdding(false); setEditingId(null); resetForm(); }}
                                className="px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl font-bold transition-colors"
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* List */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredTestimonials.map(item => (
                    <div key={item.id} className="group bg-white rounded-[2rem] p-6 border border-slate-100 shadow-lg hover:shadow-xl transition-all relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity z-10 flex gap-2">
                            <span className="px-3 py-1 bg-slate-100 rounded-lg text-xs font-bold text-slate-500 border border-slate-200 h-fit self-center">
                                {item.category || 'Student'}
                            </span>
                            <button
                                onClick={() => handleEdit(item)}
                                className="p-2 bg-blue-50 text-blue-500 rounded-xl hover:bg-blue-500 hover:text-white transition-colors"
                                title="Edit"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path></svg>
                            </button>
                            <button
                                onClick={() => handleDelete(item.id)}
                                className="p-2 bg-red-50 text-red-500 rounded-xl hover:bg-red-500 hover:text-white transition-colors"
                                title="Delete"
                            >
                                <TrashIcon size={18} />
                            </button>
                        </div>

                        <div className="flex items-start gap-4 mb-4">
                            <div className="w-14 h-14 rounded-2xl bg-slate-100 overflow-hidden flex-shrink-0 border-2 border-white shadow-md">
                                {item.avatarUrl ? (
                                    <img src={item.avatarUrl} alt={item.name} className="w-full h-full object-cover" />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-slate-400">
                                        <UserIcon size={24} />
                                    </div>
                                )}
                            </div>
                            <div>
                                <h4 className="font-black text-slate-800 text-lg leading-tight">{item.name}</h4>
                                <p className="text-xs font-bold text-orange-500 uppercase tracking-wide">{item.role || 'User'}</p>
                            </div>
                        </div>

                        <div className="flex mb-4">
                            {[...Array(5)].map((_, i) => (
                                <StarIcon key={i} size={14} className={i < item.rating ? "text-amber-400 fill-current" : "text-slate-200"} />
                            ))}
                        </div>

                        <div className="relative">
                            <span className="absolute -top-4 -left-2 text-6xl text-slate-100 font-serif leading-none select-none">"</span>
                            <p className="text-slate-600 font-medium relative z-10 italic leading-relaxed">
                                {item.quote}
                            </p>
                        </div>
                    </div>
                ))}

                {!loading && filteredTestimonials.length === 0 && (
                    <div className="col-span-full py-12 text-center text-slate-400 font-medium bg-slate-50 rounded-3xl border border-dashed border-slate-200">
                        {filterCategory === 'All' ? 'No testimonials yet. Click "Add New" to get started!' : `No ${filterCategory} testimonials found.`}
                    </div>
                )}
            </div>
        </div>
    );
};

export default TestimonialsManager;
