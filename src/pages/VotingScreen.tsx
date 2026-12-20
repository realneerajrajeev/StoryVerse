import React from 'react';
import { PixelButton } from '../components/PixelButton';
import { PixelStarIcon } from '../components/PixelIcons';
import { StarfieldBg } from '../components/StarfieldBg';
import { useLobbyStore } from '../store/useLobbyStore';
import { useNavigationStore } from '../store/useNavigationStore';
import { usePlayerStore } from '../store/usePlayerStore';

export const VotingScreen: React.FC = () => {
  const { lobby, leaveLobby } = useLobbyStore();
  const currentPlayerId = usePlayerStore((state) => state.id);
  const setActiveScreen = useNavigationStore((state) => state.setActiveScreen);

  const handleBack = async () => {
    await leaveLobby(currentPlayerId);
    setActiveScreen('landing');
  };

  return (
    <div className="relative flex min-h-screen w-full flex-col overflow-x-hidden">
      <StarfieldBg />

      <header className="relative z-20 w-full border-b-2 border-slate-pillar/80 bg-space-black/85">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <PixelButton
            variant="ghost"
            onClick={handleBack}
            className="px-3 py-2 text-[0.65rem]"
          >
            &lt; BACK TO LANDING
          </PixelButton>
          {lobby && (
            <span className="font-silk text-sm text-electric-cyan">
              PARTY {lobby.code.slice(0, 3)}-{lobby.code.slice(3)} &bull; {lobby.players.length}{' '}
              PLAYERS
            </span>
          )}
        </div>
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-4 py-10 text-center">
        <div className="pixel-frame-cyan w-full bg-midnight-navy/90 p-6 sm:p-8">
          <p className="mb-3 inline-flex items-center gap-2 font-pixel text-[0.65rem] uppercase tracking-wider text-electric-cyan">
            <PixelStarIcon className="h-3.5 w-3.5" />
            <span>OPENING SENTENCE VOTING</span>
            <PixelStarIcon className="h-3.5 w-3.5" />
          </p>

          <div
            data-testid="voting-timer-preview"
            className="font-silk text-3xl sm:text-4xl font-bold tracking-[0.15em] text-sky-glow"
          >
            00:05
          </div>

          <h1 className="mt-3 font-pixel text-base sm:text-xl uppercase text-pure-white">
            ALL PLAYERS READY — MATCH STARTED!
          </h1>

          {lobby && (
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3 font-silk text-xs sm:text-sm text-muted-star">
              <span className="border border-slate-pillar bg-space-black/80 px-3 py-1">
                TIMER: <strong className="text-pure-white">{lobby.settings.turnTimer}s</strong>
              </span>
              <span className="border border-slate-pillar bg-space-black/80 px-3 py-1">
                RANDOM WORDS:{' '}
                <strong className="text-pure-white">
                  {lobby.settings.randomWordEnabled
                    ? `ON (${lobby.settings.wordSpawnChance}%)`
                    : 'OFF'}
                </strong>
              </span>
            </div>
          )}

          <p className="mt-5 font-silk text-sm text-muted-star">
            The 4-starter 5-second voting grid connects directly here in Epic 4.
          </p>
        </div>
      </main>
    </div>
  );
};
