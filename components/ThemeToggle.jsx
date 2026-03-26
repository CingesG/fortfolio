'use client';

import { useStore } from '@/store/store';

export default function ThemeToggle() {
  const { toggleTheme, theme } = useStore();
  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="fixed top-6 right-6 z-50 p-3 rounded-full backdrop-blur bg-white/10 dark:bg-white/10"
      aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      {theme === 'dark' ? '🌙' : '☀️'}
    </button>
  );
}
