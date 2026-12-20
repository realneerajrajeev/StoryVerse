import React, { useCallback, useEffect, useRef, useState } from 'react';
import { EntryHandoffModal } from '../components/EntryHandoffModal';
import { PixelButton } from '../components/PixelButton';
import { PixelStarIcon } from '../components/PixelIcons';
import { PixelToast } from '../components/PixelToast';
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

      {/* Center Hero Section */}
      <main className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center px-4 py-10 text-center sm:px-6 sm:py-14">
        <p className="mb-4 inline-flex items-center gap-2 border-2 border-slate-pillar bg-midnight-navy/85 px-3 py-1.5 font-pixel text-[0.6rem] sm:text-[0.7rem] uppercase tracking-[0.12em] text-electric-cyan">
          <PixelStarIcon className="h-3 w-3 text-electric-cyan" />
          <span>LEVEL UP YOUR VOCABULARY</span>
          <PixelStarIcon className="h-3 w-3 text-electric-cyan" />
        </p>

        <h1
          className="font-pixel uppercase leading-tight text-pure-white drop-shadow-[0_4px_0_#0A132C]"
          style={{
            fontSize: 'clamp(1.75rem, 5vw, 3.5rem)',
            letterSpacing: '0.04em',
          }}
        >
          COMPLETE THE STORY
        </h1>

        <p className="mt-5 max-w-2xl font-silk text-sm sm:text-base md:text-lg leading-relaxed text-muted-star">
          Build wild stories one sentence at a time using surprise vocabulary words. Practice solo
          against our local CPU or host a live cosmic party for up to 25 players.
        </p>

        {/* Side-by-side Mode Selection Buttons (stacked on narrow mobile) */}
        <div className="mt-8 flex w-full max-w-xl flex-col items-stretch justify-center gap-4 sm:flex-row sm:items-center">
          <PixelButton
            variant="secondary"
            onClick={() => openEntryModal('1v1-cpu')}
            className="w-full sm:w-auto sm:min-w-[210px] py-3.5"
          >
            1V1 VS CPU
          </PixelButton>

          <PixelButton
            variant="primary"
            onClick={() => openEntryModal('group-party')}
            className="w-full sm:w-auto sm:min-w-[250px] py-3.5"
          >
            <span>GROUP PARTY</span>
            <span className="border border-space-black/40 bg-space-black/15 px-1.5 py-0.5 text-[0.6rem]">
              MAX 25
            </span>
          </PixelButton>
        </div>
      </main>

      {/* Bottom Bar: Corner Star-Bullet Callouts + Centered Quick-Join Pill */}
      <footer className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-6 pt-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-5 lg:grid-cols-[1fr_auto_1fr]">
          {/* Bottom-Left Star-Bullet Callouts */}
          <ul className="flex flex-col items-center gap-1.5 text-xs sm:text-sm text-muted-star lg:items-start">
            <li className="flex items-center gap-2 font-silk">
              <PixelStarIcon className="h-3.5 w-3.5 text-electric-cyan" />
              <span>100% Local Play &mdash; Zero API Keys</span>
            </li>
            <li className="flex items-center gap-2 font-silk">
              <PixelStarIcon className="h-3.5 w-3.5 text-electric-cyan" />
              <span>Voice &amp; Text Turn Modes</span>
            </li>
          </ul>

          {/* Center Quick-Join 6-Digit Code Bar */}
          <div className="flex w-full justify-center">
            <QuickJoinBar onSubmitCode={(code) => openEntryModal('join-party', code)} />
          </div>

          {/* Bottom-Right Star-Bullet Callouts */}
          <ul className="flex flex-col items-center gap-1.5 text-xs sm:text-sm text-muted-star lg:items-end">
            <li className="flex items-center gap-2 font-silk">
              <PixelStarIcon className="h-3.5 w-3.5 text-electric-cyan" />
              <span>Git-Commit Live Story Timeline</span>
            </li>
            <li className="flex items-center gap-2 font-silk">
              <PixelStarIcon className="h-3.5 w-3.5 text-electric-cyan" />
              <span>Critics Score &amp; Best Line Awards</span>
            </li>
          </ul>
        </div>
      </footer>

      <EntryHandoffModal />
    </div>
  );
};
