import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { PixelPadlockIcon } from './PixelIcons';

export interface PixelToastProps {
  message: string | null;
  onDismiss?: () => void;
}

const steppedEase = (t: number) => Math.floor(t * 6) / 6;

export const PixelToast: React.FC<PixelToastProps> = ({ message, onDismiss }) => {
  return (
    <div className="pointer-events-none fixed left-1/2 top-20 z-40 w-[calc(100%-2rem)] max-w-xs -translate-x-1/2 sm:top-24">
      <AnimatePresence mode="wait">
        {message && (
          <motion.div
            key={message}
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.16, ease: steppedEase }}
            className="pixel-frame-cyan pointer-events-auto flex items-center justify-between gap-3 bg-midnight-navy/95 px-4 py-3 text-electric-cyan"
          >
            <div className="flex items-center gap-2.5">
              <PixelPadlockIcon className="h-4 w-4 text-warning-amber" />
              <span className="font-pixel text-[0.65rem] sm:text-[0.7rem] uppercase tracking-wide text-pure-white">
                {message}
              </span>
            </div>
            {onDismiss && (
              <button
                type="button"
                onClick={onDismiss}
                aria-label="Dismiss notification"
                className="font-pixel text-[0.6rem] text-muted-star hover:text-pure-white focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-glow"
              >
                X
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
