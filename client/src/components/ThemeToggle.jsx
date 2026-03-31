import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const ThemeToggle = () => {
    const { theme, toggleTheme } = useTheme();

    return (
        <button
            onClick={toggleTheme}
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-black/5 text-black hover:bg-black hover:text-white transition-all dark:bg-white/10 dark:text-white dark:hover:bg-white dark:hover:text-black shadow-sm active:scale-95"
            aria-label="Toggle Theme"
        >
            {theme === 'light' ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
        </button>
    );
};

export default ThemeToggle;
