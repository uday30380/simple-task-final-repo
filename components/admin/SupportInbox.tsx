import React, { useState, useEffect } from 'react';
import { db } from '../../utils/firebase';
import { collection, getDocs, updateDoc, doc, query, orderBy, limit } from 'firebase/firestore';
import { MessageIcon, MailIcon, CheckIcon, TrashIcon, FilterIcon } from '../Icons';

interface ContactMessage {
    id: string;
    name: string;
    email: string;
    subject: string;
    message: string;
    status: 'new' | 'read' | 'replied';
    createdAt: any;
}

const SupportInbox: React.FC = () => {
    const [messages, setMessages] = useState<ContactMessage[]>();
    const [loading, setLoading] = useState(true);
    const [selectedMessage, setSelectedMessage] = useState<ContactMessage | null>(null);
    const [filter, setFilter] = useState<'all' | 'new'>('all');

    useEffect(() => {
        fetchMessages();
    }, []);

    const fetchMessages = async () => {
        try {
            const q = query(collection(db, 'contact_submissions'), orderBy('createdAt', 'desc'), limit(50));
            const snap = await getDocs(q);
            const msgs = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as ContactMessage));
            setMessages(msgs);
        } catch (error) {
            console.error("Error fetching messages:", error);
        } finally {
            setLoading(false);
        }
    };

    const markAsRead = async (msg: ContactMessage) => {
        if (msg.status === 'read') return;
        try {
            await updateDoc(doc(db, 'contact_submissions', msg.id), { status: 'read' });
            setMessages(prev => prev?.map(m => m.id === msg.id ? { ...m, status: 'read' } : m));
        } catch (err) {
            console.error(err);
        }
    };

    const handleSelect = (msg: ContactMessage) => {
        setSelectedMessage(msg);
        markAsRead(msg);
    };

    const handleDelete = async (e: React.MouseEvent, id: string) => {
        e.stopPropagation();
        if (!confirm('Delete this message?')) return;
        // Mock delete for safety, real app would delete doc
        setMessages(prev => prev?.filter(m => m.id !== id));
        if (selectedMessage?.id === id) setSelectedMessage(null);
    };

    const formatDate = (timestamp: any) => {
        if (!timestamp) return 'N/A';
        const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
        return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    const filteredMessages = messages?.filter(m => filter === 'all' || m.status === 'new');

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-140px)] animate-fade-in content-start">
            {/* List */}
            <div className="bg-white border border-slate-100 rounded-3xl overflow-hidden flex flex-col h-full shadow-2xl shadow-slate-200/50">
                <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
                    <div>
                        <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                            Inbox
                            <span className="text-xs font-medium px-2 py-0.5 bg-orange-100 text-orange-600 rounded-full border border-orange-200">
                                {messages?.filter(m => m.status === 'new').length} New
                            </span>
                        </h2>
                    </div>
                    <div className="flex gap-1">
                        <button
                            onClick={() => setFilter('all')}
                            className={`p-1.5 rounded-lg transition-colors ${filter === 'all' ? 'bg-orange-500 text-white shadow-md shadow-orange-500/20' : 'text-slate-400 hover:bg-slate-100'}`}
                            title="All Messages"
                        >
                            <MailIcon size={16} />
                        </button>
                        <button
                            onClick={() => setFilter('new')}
                            className={`p-1.5 rounded-lg transition-colors ${filter === 'new' ? 'bg-orange-500 text-white shadow-md shadow-orange-500/20' : 'text-slate-400 hover:bg-slate-100'}`}
                            title="Unread Only"
                        >
                            <FilterIcon size={16} />
                        </button>
                    </div>
                </div>
                <div className="overflow-y-auto flex-1 p-2 space-y-1 custom-scrollbar">
                    {loading ? (
                        <div className="flex flex-col items-center justify-center h-40 gap-3">
                            <div className="w-6 h-6 border-2 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
                            <p className="text-xs text-slate-500">Syncing...</p>
                        </div>
                    ) : filteredMessages?.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-40 gap-3 opacity-50">
                            <MailIcon size={32} className="text-slate-300" />
                            <p className="text-sm text-slate-400">No messages found.</p>
                        </div>
                    ) : (
                        filteredMessages?.map(msg => (
                            <button
                                key={msg.id}
                                onClick={() => handleSelect(msg)}
                                className={`w-full text-left p-4 rounded-xl transition-all border group relative ${selectedMessage?.id === msg.id
                                    ? 'bg-orange-500 text-white border-orange-500 shadow-xl shadow-orange-500/20'
                                    : msg.status === 'new'
                                        ? 'bg-white border-orange-100 shadow-sm hover:border-orange-200 hover:shadow-md'
                                        : 'bg-transparent border-transparent hover:bg-slate-50 text-slate-500'
                                    }`}
                            >
                                <div className="flex justify-between items-start mb-1">
                                    <span className={`text-sm font-bold truncate pr-4 ${selectedMessage?.id === msg.id ? 'text-white' : 'text-slate-800'}`}>
                                        {msg.name}
                                    </span>
                                    {msg.status === 'new' && (
                                        <span className={`w-2 h-2 rounded-full ${selectedMessage?.id === msg.id ? 'bg-white' : 'bg-orange-500'}`}></span>
                                    )}
                                </div>
                                <div className={`text-xs mb-2 truncate font-medium ${selectedMessage?.id === msg.id ? 'text-orange-50' : 'text-slate-500'}`}>{msg.subject}</div>
                                <div className={`text-[10px] font-mono text-right ${selectedMessage?.id === msg.id ? 'text-orange-100' : 'text-slate-400'}`}>
                                    {formatDate(msg.createdAt).split(' ')[0]}
                                </div>

                                <div
                                    onClick={(e) => handleDelete(e, msg.id)}
                                    className={`absolute right-2 bottom-2 p-1.5 rounded-lg opacity-0 group-hover:opacity-100 hover:bg-rose-500 hover:text-white transition-all ${selectedMessage?.id === msg.id ? 'text-white/70' : 'text-slate-400'}`}
                                >
                                    <TrashIcon size={14} />
                                </div>
                            </button>
                        ))
                    )}
                </div>
            </div>

            {/* Detail View */}
            <div className="lg:col-span-2 bg-white border border-slate-100 rounded-3xl overflow-hidden flex flex-col h-full relative shadow-2xl shadow-slate-200/50">
                {selectedMessage ? (
                    <div className="flex flex-col h-full animate-fade-in">
                        <div className="p-8 border-b border-slate-100 bg-slate-50/50">
                            <div className="flex justify-between items-start mb-6">
                                <h2 className="text-3xl font-black text-slate-800 leading-tight">{selectedMessage.subject}</h2>
                                <span className="text-xs font-mono text-slate-500 bg-white px-3 py-1.5 rounded-lg border border-slate-200 flex items-center gap-2 shadow-sm">
                                    <CheckIcon size={12} className="text-emerald-500" />
                                    {formatDate(selectedMessage.createdAt)}
                                </span>
                            </div>
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-orange-400 to-amber-500 flex items-center justify-center text-white text-lg font-bold shadow-lg shadow-orange-500/20">
                                    {selectedMessage.name.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                    <div className="text-lg font-bold text-slate-800">{selectedMessage.name}</div>
                                    <div className="text-sm text-slate-500 flex items-center gap-1.5 font-medium">
                                        <MailIcon size={14} />
                                        {selectedMessage.email}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="flex-1 p-8 overflow-y-auto custom-scrollbar">
                            <div className="prose prose-slate max-w-none">
                                <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 text-slate-600 leading-relaxed text-base shadow-inner">
                                    {selectedMessage.message}
                                </div>
                            </div>
                        </div>

                        <div className="p-6 border-t border-slate-100 bg-slate-50/50 flex justify-end gap-3">
                            <button
                                onClick={() => setSelectedMessage(null)}
                                className="px-4 py-2 text-slate-500 hover:text-slate-800 font-bold text-sm transition-colors"
                            >
                                Close
                            </button>
                            <a
                                href={`mailto:${selectedMessage.email}?subject=Re: ${selectedMessage.subject}`}
                                className="flex items-center gap-2 px-6 py-3 bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold rounded-xl transition-all shadow-lg shadow-slate-900/20 transform active:scale-95"
                            >
                                <MailIcon size={18} />
                                Reply via Email
                            </a>
                        </div>
                    </div>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-slate-500 p-8 text-center bg-slate-50/50">
                        <div className="w-24 h-24 rounded-full bg-white flex items-center justify-center mb-6 border border-slate-100 shadow-xl shadow-slate-200/50">
                            <MessageIcon size={40} className="text-slate-300" />
                        </div>
                        <h3 className="text-xl font-bold text-slate-700 mb-2">No message selected</h3>
                        <p className="text-sm text-slate-400 max-w-xs">Select a message from the list to view its contents, reply, or manage its status.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default SupportInbox;
