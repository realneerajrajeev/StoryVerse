import React from 'react';
import { AvatarDisplay } from '../components/AvatarDisplay';
import { PixelButton } from '../components/PixelButton';
import { PixelStarIcon } from '../components/PixelIcons';
import { StarfieldBg } from '../components/StarfieldBg';
import { useGameStore } from '../store/useGameStore';
import { useLobbyStore } from '../store/useLobbyStore';
import { useNavigationStore } from '../store/useNavigationStore';
import { usePlayerStore } from '../store/usePlayerStore';

export const ResultsScreen: React.FC = () => {
  const { lobby, leaveLobby } = useLobbyStore();
  const { mode, openingSentence, soloGameplay, soloPlayers, resetGame } = useGameStore();
  const currentPlayerId = usePlayerStore((state) => state.id);
  const setActiveScreen = useNavigationStore((state) => state.setActiveScreen);

  const isSolo = !lobby && mode === '1v1-cpu';
  const players = isSolo ? soloPlayers : lobby?.players ?? [];
  const commits = isSolo ? soloGameplay?.commits ?? [] : lobby?.gameplay?.commits ?? [];
  const opener = lobby?.openingSentence ?? openingSentence;

  const rankedPlayers = [...players].sort((a, b) => b.points - a.points);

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
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
          <PixelButton variant="ghost" onClick={handleBack} className="px-3 py-2 text-[0.65rem]">
            &lt; BACK TO LANDING
          </PixelButton>
          <span className="font-pixel text-xs uppercase text-electric-cyan">
            STORY COMPLETE!
          </span>
        </div>
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-4 py-8 sm:px-6">
        <section className="pixel-frame-cyan bg-midnight-navy/95 p-6 text-center">
          <p className="mb-2 inline-flex items-center gap-2 font-pixel text-[0.65rem] uppercase text-electric-cyan">
            <PixelStarIcon className="h-3.5 w-3.5" />
            <span>FINAL STANDINGS</span>
            <PixelStarIcon className="h-3.5 w-3.5" />
          </p>
          <h1 className="font-pixel text-lg sm:text-2xl uppercase text-pure-white">
            STORY COMPLETE!
          </h1>

          <div className="mt-5 grid grid-cols-1 gap-3 text-left sm:grid-cols-2">
            {rankedPlayers.map((player, index) => (
              <div
                key={player.id}
                className="flex items-center justify-between gap-3 border-2 border-slate-pillar bg-space-black/80 p-3"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="font-pixel text-xs text-warning-amber">#{index + 1}</span>
                  <AvatarDisplay
                    avatarType={player.avatarType}
                    avatarValue={player.avatarValue}
                    alt={`${player.name} avatar`}
                    sizeClass="w-10 h-10"
                  />
                  <span className="truncate font-silk text-sm font-bold text-pure-white">
                    {player.name}
                  </span>
                </div>
                <span className="font-pixel text-xs text-electric-cyan">
                  {player.points} PTS
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="pixel-frame bg-midnight-navy/85 p-5 space-y-3">
          <h2 className="font-pixel text-xs uppercase text-sky-glow">FULL STORY TRANSCRIPT</h2>
          {opener && (
            <p className="font-silk text-base text-electric-cyan">{opener.text}</p>
          )}
          {commits
            .filter((c) => !c.timedOut && c.sentence.trim().length > 0)
            .map((c) => (
              <p key={c.id} className="font-silk text-sm sm:text-base text-pure-white">
                {c.sentence}
              </p>
            ))}
          <p className="pt-2 font-silk text-xs text-muted-star">
            Critics Score, 5-Star Rating, and Best Story Line Awards connect here in Epic 7.
          </p>
        </section>
      </main>
    </div>
  );
};
