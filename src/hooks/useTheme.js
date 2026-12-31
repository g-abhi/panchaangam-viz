import { useCallback, useEffect, useState } from 'react';
import { readSetting, writeSetting } from '@/lib/storage';

/** Light paper by default; the reader's choice is remembered. index.html applies it before paint. */
export default function useTheme() {
    const [theme, setTheme] = useState(() => (readSetting('theme') === 'dark' ? 'dark' : 'light'));

    useEffect(() => {
        document.documentElement.classList.toggle('dark', theme === 'dark');
    }, [theme]);

    const toggleTheme = useCallback(() => {
        const next = theme === 'dark' ? 'light' : 'dark';
        writeSetting('theme', next);
        setTheme(next);
    }, [theme]);

    return { theme, toggleTheme };
}
