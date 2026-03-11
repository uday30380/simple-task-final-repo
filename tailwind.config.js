/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./components/**/*.{js,ts,jsx,tsx}",
        "./context/**/*.{js,ts,jsx,tsx}",
        "./hooks/**/*.{js,ts,jsx,tsx}",
        "./utils/**/*.{js,ts,jsx,tsx}",
        "./app/**/*.{js,ts,jsx,tsx}",
        "./*.{js,ts,jsx,tsx}",
    ],
    darkMode: 'class',
    theme: {
        extend: {
            colors: {
                theme: {
                    primary: '#FF8800', // Vibrant Orange
                    secondary: '#0B1437', // Deep Navy Background
                    accent: '#FF9500', // Slightly lighter Orange
                    dark: '#1B254B', // Dark Text
                    light: '#F4F7FE', // Light Background
                },
                // Old palette kept for compatibility but overridden visually
                slate: {
                    50: '#F8F9FA',
                    100: '#F1F3F9',
                    200: '#E2E8F0',
                    300: '#CBD5E1',
                    400: '#94A3B8',
                    500: '#64748B',
                    600: '#475569',
                    700: '#334155',
                    800: '#1E293B',
                    850: '#1B2559', // Dark Blue/Navy for sidebar text
                    900: '#111C44', // Darker Navy
                    950: '#0B1437', // Deepest Navy
                }
            },
            fontFamily: {
                sans: ['DM Sans', 'Inter', 'sans-serif'], // Professional font
            },
            backgroundImage: {
                'coral-gradient': 'linear-gradient(135deg, #FF8800 0%, #FFAA44 100%)',
            }
        },
    },
    plugins: [],
}
