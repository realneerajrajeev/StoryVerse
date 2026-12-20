import React, { useEffect, useId } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

export interface PixelModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

const steppedEase = (t: number) => Math.floor(t * 6) / 6;

export const PixelModal: React.FC<PixelModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
}) => {
  const titleId = useId();

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="pixel-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18, ease: steppedEase }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-space-black/80 px-3 py-4 sm:px-4 sm:py-6 backdrop-blur-[2px]"
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.2, ease: steppedEase }}
            className="pixel-frame-cyan relative max-h-[90dvh] w-full max-w-md overflow-y-auto bg-midnight-navy p-4 sm:p-6 text-pure-white"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between gap-3 border-b-2 border-slate-pillar pb-3">
              <h2
                id={titleId}
                className="font-pixel text-xs sm:text-sm uppercase tracking-wider text-sky-glow"
              >
                {title}
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="pixel-btn-ghost px-2 py-1 font-pixel text-[0.65rem] uppercase focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-glow"
              >
                X
              </button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
