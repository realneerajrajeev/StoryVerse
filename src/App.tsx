import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { PixelGridTransition } from './components/PixelGridTransition';
import { GameplayScreen } from './pages/GameplayScreen';
import { LandingScreen } from './pages/LandingScreen';
import { LobbyScreen } from './pages/LobbyScreen';
import { ResultsScreen } from './pages/ResultsScreen';
import { SoloEntryScreen } from './pages/SoloEntryScreen';
import { VotingScreen } from './pages/VotingScreen';
import { useNavigationStore } from './store/useNavigationStore';
import { useThemeStore } from './store/useThemeStore';
import type { AppScreen } from './types/game';

const SCREEN_BANNERS: Record<AppScreen, string> = {
  landing: 'STORYVERSE',
  lobby: 'ENTERING LOBBY',
  'solo-1v1': 'PLAYER VS CPU',
  voting: 'CAST YOUR VOTE!',
  gameplay: 'STORY TIME!',
  results: 'FINAL AWARDS!',
};

export const App: React.FC = () => {
  const activeScreen = useNavigationStore((state) => state.activeScreen);
  const entryModalOpen = useNavigationStore((state) => state.entryModal.isOpen);
  const theme = useThemeStore((state) => state.theme);
  const transitionCount = useThemeStore((state) => state.transitionCount);

  const prevScreenRef = useRef<AppScreen>(activeScreen);
  const prevModalOpenRef = useRef<boolean>(entryModalOpen);
  const [gridTransition, setGridTransition] = useState<{
    id: number;
    label?: string;
    variant: 'screen' | 'modal';
  } | null>(null);
  const [themePulse, setThemePulse] = useState<{ id: number; to: 'dark' | 'light' } | null>(null);

  // Smooth pixelated tile arrangement on every screen-to-screen change
  useEffect(() => {
    if (prevScreenRef.current === activeScreen) return;
    prevScreenRef.current = activeScreen;

    const id = Date.now();
    setGridTransition({
      id,
      label: SCREEN_BANNERS[activeScreen],
      variant: 'screen',
    });
    const timer = window.setTimeout(() => {
      setGridTransition((curr) => (curr?.id === id ? null : curr));
    }, 620);

    return () => window.clearTimeout(timer);
  }, [activeScreen]);

  // Smooth pixelated tile arrangement when opening GROUP PARTY / PLAYER VS CPU entry flow
  useEffect(() => {
    const wasOpen = prevModalOpenRef.current;
    prevModalOpenRef.current = entryModalOpen;
    if (!wasOpen && entryModalOpen) {
      const id = Date.now() + 1;
      setGridTransition({ id, variant: 'modal' });
      const timer = window.setTimeout(() => {
        setGridTransition((curr) => (curr?.id === id ? null : curr));
      }, 560);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [entryModalOpen]);

  // Fun cosmic eclipse / dawn radial flash when switching between Dark and Light theme
  useEffect(() => {
    if (transitionCount === 0) return;
    const id = transitionCount;
    setThemePulse({ id, to: theme });
    const timer = window.setTimeout(() => {
      setThemePulse((curr) => (curr?.id === id ? null : curr));
    }, 480);

    return () => window.clearTimeout(timer);
  }, [transitionCount, theme]);

  const renderScreen = () => {
    if (activeScreen === 'results') {
      return <ResultsScreen />;
    }
    if (activeScreen === 'gameplay') {
      return <GameplayScreen />;
    }
    if (activeScreen === 'voting') {
      return <VotingScreen />;
    }
    if (activeScreen === 'lobby') {
      return <LobbyScreen />;
    }
    if (activeScreen === 'solo-1v1') {
      return <SoloEntryScreen />;
    }
    return <LandingScreen />;
  };

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden">
      <motion.div
        key={activeScreen}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, ease: 'easeOut' }}
      >
        {renderScreen()}
      </motion.div>

      {/* Smooth Pixelated Tile Arrangement Transition for screens & mode entry */}
      <PixelGridTransition
        triggerKey={gridTransition?.id ?? null}
        label={gridTransition?.label}
        variant={gridTransition?.variant}
      />

      {/* Non-blocking Cosmic Dawn / Eclipse Wipe on Dark <-> Light theme switch */}
      <AnimatePresence>
        {themePulse && (
          <motion.div
            key={`theme-${themePulse.id}`}
            aria-hidden="true"
            data-testid="theme-transition-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.9, 0] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.46, times: [0, 0.35, 1] }}
            className="pointer-events-none fixed inset-0 z-[70] flex items-center justify-center overflow-hidden"
          >
            <motion.div
              initial={{ scale: 0.1, opacity: 0.85 }}
              animate={{ scale: 3.6, opacity: 0 }}
              transition={{ duration: 0.46, ease: 'easeOut' }}
              className="absolute h-80 w-80 rounded-full"
              style={{
                background:
                  themePulse.to === 'light'
                    ? 'radial-gradient(circle, rgba(250, 204, 21, 0.65) 0%, rgba(124, 200, 255, 0.45) 50%, transparent 72%)'
                    : 'radial-gradient(circle, rgba(56, 189, 248, 0.55) 0%, rgba(10, 19, 44, 0.7) 50%, transparent 72%)',
              }}
            />
            <motion.div
              initial={{ rotate: -120, scale: 0.6, opacity: 0 }}
              animate={{ rotate: 0, scale: 1.15, opacity: [0, 1, 0] }}
              transition={{ duration: 0.44, times: [0, 0.4, 1] }}
              className="border-2 border-electric-cyan bg-midnight-navy/95 px-4 py-2 font-pixel text-[0.65rem] sm:text-xs uppercase tracking-[0.16em] text-warning-amber shadow-[0_0_24px_rgba(56,189,248,0.5)]"
            >
              {themePulse.to === 'light' ? 'DAYBREAK MODE' : 'COSMIC NIGHT'}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default App;
