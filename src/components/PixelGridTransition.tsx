import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useThemeStore } from '../store/useThemeStore';

export interface PixelGridTransitionProps {
  triggerKey: number | null;
  label?: string;
  variant?: 'screen' | 'modal';
}

const COLUMNS = 12;
const COLUMN_INDICES = Array.from({ length: COLUMNS }, (_, i) => i);

export const PixelGridTransition: React.FC<PixelGridTransitionProps> = ({
  triggerKey,
  label,
  variant = 'screen',
}) => {
  const theme = useThemeStore((state) => state.theme);
  const isLight = theme === 'light';

  return (
    <AnimatePresence>
      {triggerKey !== null && (
        <motion.div
          key={`pixel-curtain-${triggerKey}`}
          aria-hidden="true"
          data-testid="pixel-grid-transition"
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.12 }}
          className="pointer-events-none fixed inset-0 z-[65] overflow-hidden"
        >
          {/* Crisp 16-bit Pixel Curtain Sweep — high contrast in both Dark and Light themes */}
          <div
            className="grid h-full w-full"
            style={{ gridTemplateColumns: `repeat(${COLUMNS}, minmax(0, 1fr))` }}
          >
            {COLUMN_INDICES.map((col) => {
              const delay = col * 0.018;
              const isEven = col % 2 === 0;
              return (
                <motion.div
                  key={col}
                  initial={{ scaleY: 0, opacity: variant === 'modal' ? 0.55 : 0.92 }}
                  animate={{
                    scaleY: [0, 1, 0],
                    opacity:
                      variant === 'modal'
                        ? [0.2, 0.55, 0]
                        : [0.35, 0.96, 0],
                  }}
                  transition={{
                    duration: 0.38,
                    delay,
                    times: [0, 0.44, 1],
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  style={{
                    transformOrigin: isEven ? 'top center' : 'bottom center',
                    backgroundColor: isLight
                      ? isEven
                        ? '#0284C7'
                        : '#0EA5E9'
                      : isEven
                        ? '#0A132C'
                        : '#11224D',
                    boxShadow: isLight
                      ? 'inset 0 0 0 1px rgba(255, 255, 255, 0.35)'
                      : 'inset 0 0 0 1px rgba(56, 189, 248, 0.35)',
                  }}
                  className="relative h-full w-full"
                >
                  {/* Leading pixel glow edge */}
                  <span
                    className={`absolute left-0 right-0 h-1.5 ${
                      isEven ? 'bottom-0' : 'top-0'
                    }`}
                    style={{
                      backgroundColor: isLight ? '#FEF08A' : '#38BDF8',
                    }}
                  />
                </motion.div>
              );
            })}
          </div>

          {/* Crisp centered arcade level pill during screen-to-screen transitions */}
          {label && variant === 'screen' && (
            <div className="absolute inset-0 flex items-center justify-center">
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 6 }}
                animate={{
                  opacity: [0, 1, 1, 0],
                  scale: [0.9, 1.02, 1, 0.96],
                  y: [6, 0, 0, -4],
                }}
                transition={{
                  duration: 0.46,
                  times: [0, 0.25, 0.72, 1],
                  ease: 'easeOut',
                }}
                style={{
                  backgroundColor: isLight ? '#0F172A' : '#040712',
                  borderColor: isLight ? '#FACC15' : '#38BDF8',
                  color: isLight ? '#FFFFFF' : '#7CC8FF',
                }}
                className="border-2 px-5 py-2.5 font-pixel text-xs sm:text-sm uppercase tracking-[0.18em] shadow-[0_6px_24px_rgba(4,7,18,0.45)]"
              >
                {label}
              </motion.div>
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};
