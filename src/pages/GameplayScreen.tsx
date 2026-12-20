import React from 'react';
import { PixelButton } from '../components/PixelButton';
import { PixelStarIcon } from '../components/PixelIcons';
import { StarfieldBg } from '../components/StarfieldBg';
import { useGameStore } from '../store/useGameStore';
import { useLobbyStore } from '../store/useLobbyStore';
import { useNavigationStore } from '../store/useNavigationStore';
import { usePlayerStore } from '../store/usePlayerStore';

export const GameplayScreen: React.FC = () => {
  const { lobby, leaveLobby } = useLobbyStore();
  const { mode, openingSentence, resetGame } = useGameStore();
  const currentPlayerId = usePlayerStore((state) => state.id);
  const setActiveScreen = useNavigationStore((state) => state.setActiveScreen);

  const activeOpener = lobby?.openingSentence ?? openingSentence;
  const isSolo = !lobby && mode === '1v1-cpu';

  const handleBack = async () => {
    if (lobby) {
      await leaveLobby(currentPlayerId);
    }
    resetGame();
    setActiveScreen('landing');
  };

  return (
    <div className="relative flex min-h-screen w-full flex-col overflow-x-hidden">
      <StarfieldBg />

      <header className="relative z-20 w-full border-b-2 border-slate-pillar/80 bg-space-black/85">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <PixelButton
            variant="ghost"
            onClick={handleBack}
            className="px-3 py-2 text-[0.65rem]"
          >
            &lt; BACK TO LANDING
          </PixelButton>
          <span className="font-pixel text-[0.65rem] uppercase tracking-wider text-electric-cyan">
            ROUND 1 &bull; {isSolo ? '1V1 VS CPU' : `${lobby?.players.length ?? 0} PLAYERS`}
          </span>
        </div>
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-4 py-8 sm:px-6">
        {/* Pinned Opening Sentence Banner */}
        <section
          aria-label="Pinned opening sentence"
          className="pixel-frame-cyan bg-midnight-navy/95 p-5 sm:p-6"
        >
          <div className="mb-2 flex items-center gap-2 font-pixel text-[0.6rem] uppercase tracking-wider text-electric-cyan">
            <PixelStarIcon className="h-3.5 w-3.5" />
            <span>PINNED OPENING SENTENCE</span>
          </div>
          <p
            data-testid="pinned-opening-sentence"
            className="font-silk text-base sm:text-lg leading-relaxed text-pure-white"
          >
            {activeOpener ? activeOpener.text : 'Preparing story starter...'}
          </p>
        </section>

        <div className="pixel-frame bg-midnight-navy/80 p-6 text-center font-silk text-sm text-muted-star">
          Git-Commit Story Timeline &amp; Host Console (Epic 5) connect directly below this pinned
          opening sentence.
        </div>
      </main>
    </div>
  );
};
