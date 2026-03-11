import React from 'react';

const PagesManager: React.FC = () => {
    return (
        <div className="p-6 bg-white rounded-2xl border border-orange-100 shadow-sm animate-fade-in">
            <h2 className="text-2xl font-bold text-slate-800 mb-4">Pages Manager</h2>
            <p className="text-slate-600">Edit static content on Home, About, and other pages.</p>
            {/* Implementation coming in Phase 3 */}
            <div className="mt-8 p-8 border-2 border-dashed border-slate-200 rounded-xl flex items-center justify-center text-slate-400">
                WYSIWYG Page Editor Placeholder
            </div>
        </div>
    );
};

export default PagesManager;
