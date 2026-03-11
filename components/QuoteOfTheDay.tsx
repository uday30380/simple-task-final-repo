import React, { useState, useEffect } from 'react';

const quotes = [
    "The only way to do great work is to love what you do. - Steve Jobs",
    "Believe you can and you're halfway there. - Theodore Roosevelt",
    "It does not matter how slowly you go as long as you do not stop. - Confucius",
    "Your time is limited, so don't waste it living someone else's life. - Steve Jobs",
    "The future belongs to those who believe in the beauty of their dreams. - Eleanor Roosevelt",
    "Don't watch the clock; do what it does. Keep going. - Sam Levenson",
    "Success is not final, failure is not fatal: It is the courage to continue that counts. - Winston Churchill",
    "Quality is not an act, it is a habit. - Aristotle",
    "Productivity is never an accident. It is always the result of a commitment to excellence, intelligent planning, and focused effort. - Paul J. Meyer",
    "Focus on being productive instead of busy. - Tim Ferriss"
];

const QuoteOfTheDay: React.FC = () => {
    const [quote, setQuote] = useState(() => quotes[Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 1000 / 60 / 60 / 24) % quotes.length]);

    const refreshQuote = () => {
        const random = Math.floor(Math.random() * quotes.length);
        setQuote(quotes[random]);
    };

    return (
        <div className="bg-white rounded-[30px] p-6 border border-slate-100 shadow-sm relative overflow-hidden group hover:shadow-md transition-all">
            {/* Decor */}
            <div className="absolute top-0 right-0 p-3 opacity-5 group-hover:opacity-10 transition-opacity text-theme-primary">
                <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M14.017 21L14.017 18C14.017 16.8954 14.9124 16 16.017 16H19.017C19.5693 16 20.017 15.5523 20.017 15V9C20.017 8.44772 19.5693 8 19.017 8H15.017C14.4647 8 14.017 8.44772 14.017 9V11C14.017 11.5523 13.5693 12 13.017 12H12.017V5H22.017V15C22.017 18.3137 19.3307 21 16.017 21H14.017ZM5.01691 21L5.01691 18C5.01691 16.8954 5.91234 16 7.01691 16H10.0169C10.5692 16 11.0169 15.5523 11.0169 15V9C11.0169 8.44772 10.5692 8 10.0169 8H6.01691C5.46462 8 5.01691 8.44772 5.01691 9V11C5.01691 11.5523 4.56919 12 4.01691 12H3.01691V5H13.0169V15C13.0169 18.3137 10.3306 21 7.01691 21H5.01691Z"></path>
                </svg>
            </div>

            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                Daily Inspiration
            </h3>

            <p className="text-sm font-medium text-slate-700 italic leading-relaxed">
                "{quote.split(' - ')[0]}"
            </p>
            <p className="text-xs text-theme-primary font-bold mt-2 text-right">
                — {quote.split(' - ')[1]}
            </p>

            <button
                onClick={refreshQuote}
                className="absolute bottom-2 left-2 p-2 text-slate-400 hover:text-theme-primary transition-colors opacity-0 group-hover:opacity-100"
                title="New Quote"
            >
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M23 4v6h-6"></path>
                    <path d="M1 20v-6h6"></path>
                    <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path>
                </svg>
            </button>
        </div>
    );
};

export default QuoteOfTheDay;
