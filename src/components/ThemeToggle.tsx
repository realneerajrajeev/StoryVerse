import React from 'react';
import { motion } from 'framer-motion';
import { useThemeStore } from '../store/useThemeStore';

export interface ThemeToggleProps {
  className?: string;
}

const PixelSunIcon: React.FC = () => (
  <svg
    viewBox="0 0 12 12"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className="pixelated h-3.5 w-3.5 shrink-0"
  >
    <rect x="5" y="0" width="2" height="2" fill="currentColor" />
    <rect x="5" y="10" width="2" height="2" fill="currentColor" />
    <rect x="0" y="5" width="2" height="2" fill="currentColor" />
    <rect x="10" y="5" width="2" height="2" fill="currentColor" />
    <rect x="2" y="2" width="1" height="1" fill="currentColor" />
    <rect x="9" y="2" width="1" height="1" fill="currentColor" />
    <rect x="2" y="9" width="1" height="1" fill="currentColor" />
    <rect x="9" y="9" width="1" height="1" fill="currentColor" />
    <rect x="4" y="3" width="4" height="6" fill="currentColor" />
    <rect x="3" y="4" width="6" height="4" fill="currentColor" />
  </svg>
);

const PixelMoonIcon: React.FC = () => (
  <svg
    viewBox="0 0 12 12"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className="pixelated h-3.5 w-3.5 shrink-0"
  >
    <rect x="4" y="1" width="4" height="1" fill="currentColor" />
    <rect x="2" y="2" width="3" height="2" fill="currentColor" />
    <rect x="1" y="4" width="3" height="4" fill="currentColor" />
    <rect x="2" y="8" width="3" height="2" fill="currentColor" />
    <rect x="4" y="10" width="5" height="1" fill="currentColor" />
    <rect x="7" y="9" width="3" height="1" fill="currentColor" />
    <rect x="9" y="7" width="2" height="2" fill="currentColor" />
  </svg>
);

export const ThemeToggle: React.FC<ThemeToggleProps> = ({ className = '' }) => {
  const theme = useThemeStore((state) => state.theme);
  const toggleTheme = useThemeStore((state) => state.toggleTheme);
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      data-testid="theme-toggle"
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      className={`pixel-btn-secondary inline-flex min-h-[38px] items-center gap-1.5 px-2.5 py-1.5 font-pixel text-[0.55rem] uppercase tracking-wider focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-glow ${className}`}
    >
      <motion.span
        key={theme}
        initial={{ rotate: -90, scale: 0.6, opacity: 0 }}
        animate={{ rotate: 0, scale: 1, opacity: 1 }}
        transition={{ duration: 0.25 }}
        className="inline-flex items-center text-warning-amber"
      >
        {isDark ? <PixelSunIcon /> : <PixelMoonIcon />}
      </motion.span>
      <span className="hidden sm:inline">{isDark ? 'LIGHT' : 'DARK'}</span>
    </button>
  );
};
