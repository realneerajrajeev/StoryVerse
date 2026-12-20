import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { PixelButton } from '../components/PixelButton';
import { PixelCpuIcon, PixelGroupIcon } from '../components/PixelIcons';
import { PixelToast } from '../components/PixelToast';
import { ProfilePartyModal } from '../components/ProfilePartyModal';
import { QuickJoinBar } from '../components/QuickJoinBar';
import { StarfieldBg } from '../components/StarfieldBg';
import { TopNav } from '../components/TopNav';
import { useNavigationStore } from '../store/useNavigationStore';

const TOAST_DURATION_MS = 2800;

export const LandingScreen: React.FC = () => {
  const openEntryModal = useNavigationStore((state) => state.openEntryModal);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearToastTimer = useCallback(() => {
    if (toastTimerRef.current !== null) {
      clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
  }, []);

  const showToast = useCallback(
    (message: string) => {
      clearToastTimer();
      setToastMessage(message);
      toastTimerRef.current = setTimeout(() => {
        setToastMessage(null);
        toastTimerRef.current = null;
      }, TOAST_DURATION_MS);
    },
    [clearToastTimer],
  );

  const dismissToast = useCallback(() => {
    clearToastTimer();
    setToastMessage(null);
  }, [clearToastTimer]);

  useEffect(() => {
    return () => clearToastTimer();
  }, [clearToastTimer]);

  return (
    <div id="top" className="relative flex min-h-screen w-full flex-col overflow-x-hidden">
      <StarfieldBg />

      <TopNav
        onLockedTabClick={showToast}
        onPlayNow={() => openEntryModal('group-party')}
      />

      <PixelToast message={toastMessage} onDismiss={dismissToast} />

      {/* Center Hero Section matching reference cosmic portal design */}
      <main className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center px-4 py-6 text-center sm:px-6 sm:py-12">
        <motion.p
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="mb-4 sm:mb-5 inline-flex items-center gap-2 border border-electric-cyan/80 bg-midnight-navy/80 px-3.5 py-1.5 font-pixel text-[0.54rem] sm:text-[0.68rem] uppercase tracking-[0.14em] text-sky-glow shadow-[0_0_16px_rgb(var(--sv-electric-cyan)/0.25)] backdrop-blur-[2px]"
        >
          <span>LEVEL UP YOUR VOCABULARY</span>
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.35, delay: 0.08 }}
          className="animate-title-glow font-pixel uppercase leading-tight text-pure-white"
          style={{
            fontSize: 'clamp(1.55rem, 5.2vw, 3.65rem)',
            letterSpacing: '0.06em',
          }}
        >
          COMPLETE THE STORY
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.16 }}
          className="mt-4 sm:mt-5 max-w-sm sm:max-w-xl font-pixel text-[0.62rem] sm:text-xs md:text-sm uppercase leading-loose tracking-[0.1em] text-sky-glow drop-shadow-[0_2px_0_rgb(var(--sv-space-black))]"
        >
          BUILD STORIES. MASTER WORDS. RULE THE PARTY.
        </motion.p>

        {/* Side-by-side Mode Selection Buttons (stacked full-width cards on mobile) */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.24 }}
          className="mt-7 sm:mt-8 flex w-full max-w-sm flex-col items-stretch justify-center gap-3.5 sm:max-w-xl sm:flex-row sm:items-center sm:gap-4"
        >
          <PixelButton
            variant="secondary"
            onClick={() => openEntryModal('1v1-cpu')}
            className="min-h-[48px] w-full sm:w-auto sm:min-w-[215px] py-3.5"
          >
            <PixelCpuIcon className="h-4 w-4 text-sky-glow" />
            <span>PLAYER VS CPU</span>
          </PixelButton>

          <PixelButton
            variant="primary"
            onClick={() => openEntryModal('group-party')}
            className="animate-cta-pulse min-h-[48px] w-full sm:w-auto sm:min-w-[265px] py-3.5"
          >
            <PixelGroupIcon className="h-4 w-4 text-current" />
            <span>GROUP PARTY</span>
            <span className="bg-space-black/90 px-2 py-0.5 font-pixel text-[0.55rem] text-sky-glow">
              MAX 25
            </span>
          </PixelButton>
        </motion.div>
      </main>

      {/* Bottom Bar: Clean Centered Quick-Join 6-Digit Code Pill */}
      <footer className="relative z-10 mx-auto flex w-full max-w-7xl justify-center px-4 pb-8 pt-2 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.32 }}
          className="flex w-full justify-center"
        >
          <QuickJoinBar onSubmitCode={(code) => openEntryModal('join-party', code)} />
        </motion.div>
      </footer>

      <ProfilePartyModal />
    </div>
  );
};
