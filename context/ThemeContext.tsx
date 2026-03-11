import React, { createContext, useContext, useState, useEffect } from 'react';

export type ThemeType = 'aurora' | 'midnight' | 'sunset' | 'ocean' | 'minimal';

interface ThemeContextType {
    theme: ThemeType;
    setTheme: (theme: ThemeType) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [theme, setTheme] = useState<ThemeType>(() => {
        const saved = localStorage.getItem('app-theme') as ThemeType;
        return saved || 'aurora';
    });

    // Load from local storage on mount (Handled in initializer now)

    // Save to local storage on change
    useEffect(() => {
        localStorage.setItem('app-theme', theme);
        document.body.setAttribute('data-theme', theme);
    }, [theme]);

    // Apply minimal theme logic if needed (e.g. changing text colors globally)
    // For now, these themes mostly affect the BackgroundWrapper

    return (
        <ThemeContext.Provider value={{ theme, setTheme }}>
            {children}
        </ThemeContext.Provider>
    );
};

export const useTheme = () => {
    const context = useContext(ThemeContext);
    if (!context) {
        throw new Error('useTheme must be used within a ThemeProvider');
    }
    return context;
};
