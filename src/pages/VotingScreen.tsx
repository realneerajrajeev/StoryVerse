import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { PixelButton } from '../components/PixelButton';
import { PixelStarIcon } from '../components/PixelIcons';
import { StarfieldBg } from '../components/StarfieldBg';
import { ThemeToggle } from '../components/ThemeToggle';
import { tallyVotes } from '../engine/starterEngine';
import { useGameStore } from '../store/useGameStore';
import { useLobbyStore } from '../store/useLobbyStore';
import { useNavigationStore } from '../store/useNavigationStore';
import { usePlayerStore } from '../store/usePlayerStore';

const REVEAL_PAUSE_MS = 1200;

function formatCountdown(seconds: number): string {
  const clamped = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(clamped / 60)
    .toString()
    .padStart(2, '0');
  const secs = (clamped % 60).toString().padStart(2, '0');
  return `${mins}:${secs}`;
}

export const VotingScreen: React.FC = () => {
  const { lobby, castVote, resolveVote, leaveLobby } = useLobbyStore();
  const {
    mode: gameMode,
    soloVoteState,
    castSoloVote,
    resolveSoloVote,
    setGroupOpeningSentence,
    resetGame,
  } = useGameStore();
  const currentPlayerId = usePlayerStore((state) => state.id);
  const setActiveScreen = useNavigationStore((state) => state.setActiveScreen);

  const isSolo = !lobby && gameMode === '1v1-cpu';
  const voteState = isSolo ? soloVoteState : lobby?.voteState ?? null;
  const isHost = isSolo || lobby?.hostId === currentPlayerId;

  const durationSeconds = voteState?.durationSeconds ?? 60;
  const [secondsLeft, setSecondsLeft] = useState<number>(durationSeconds);
  const resolvedOnceRef = useRef(false);

  // Track who still needs to cast their vote
  const remainingPlayers = useMemo(() => {
    if (!voteState) return [];
    if (isSolo) {
      return voteState.votesByPlayer[currentPlayerId]
        ? []
        : [{ id: currentPlayerId, name: 'You' }];
    }
    if (!lobby) return [];
    return lobby.players.filter((p) => !voteState.votesByPlayer[p.id]);
  }, [voteState, isSolo, lobby, currentPlayerId]);

  const totalVoters = isSolo ? 1 : lobby?.players.length ?? 0;
  const votedCount = Math.max(0, totalVoters - remainingPlayers.length);
  const allPlayersVoted =
    Boolean(voteState) && totalVoters > 0 && remainingPlayers.length === 0;

  // Countdown up to 60s (resolves early if all players vote)
  useEffect(() => {
    if (!voteState || voteState.isResolved) return;
    resolvedOnceRef.current = false;
    setSecondsLeft(voteState.durationSeconds);

    const intervalId = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(intervalId);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(intervalId);
  }, [voteState?.startedAt, voteState?.durationSeconds, voteState?.isResolved]);

  // Host (or solo player) resolves winner at 00:00 OR immediately once every player has voted
  useEffect(() => {
    if (!voteState || voteState.isResolved) return;
    if (secondsLeft > 0 && !allPlayersVoted) return;
    if (!isHost || resolvedOnceRef.current) return;

    resolvedOnceRef.current = true;
    if (isSolo) {
      resolveSoloVote();
    } else {
      void resolveVote(currentPlayerId);
    }
  }, [
    secondsLeft,
    allPlayersVoted,
    voteState,
    isHost,
    isSolo,
    resolveSoloVote,
    resolveVote,
    currentPlayerId,
  ]);

  // Brief ~1.2s winner reveal highlight before auto-advancing all players to Gameplay
  useEffect(() => {
    if (!voteState?.isResolved || !voteState.winningStarterId) return;

    const winner = voteState.options.find((o) => o.id === voteState.winningStarterId);
    if (!isSolo && winner) {
      setGroupOpeningSentence(winner);
    }

    const revealTimer = setTimeout(() => {
      setActiveScreen('gameplay');
    }, REVEAL_PAUSE_MS);

    return () => clearTimeout(revealTimer);
  }, [
    voteState?.isResolved,
    voteState?.winningStarterId,
    voteState?.options,
    isSolo,
    setGroupOpeningSentence,
    setActiveScreen,
  ]);

  const counts = useMemo(() => {
    if (!voteState) return {};
    return tallyVotes(voteState.options, voteState.votesByPlayer);
  }, [voteState]);

  const mySelectedId = voteState?.votesByPlayer[currentPlayerId] ?? null;
  const isLocked = Boolean(voteState?.isResolved) || secondsLeft <= 0;
  const progressPercent = Math.max(
    0,
    Math.min(100, Math.round((secondsLeft / Math.max(1, durationSeconds)) * 100)),
  );

  const handleVote = (starterId: string) => {
    if (isLocked) return;
    if (isSolo) {
      castSoloVote(currentPlayerId, starterId);
    } else {
      void castVote(currentPlayerId, starterId);
    }
  };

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
          <div className="flex items-center gap-2.5">
            <span className="font-silk text-xs sm:text-sm text-electric-cyan">
              {isSolo
                ? 'PLAYER VS CPU • OPENING VOTE'
                : lobby
                  ? `PARTY ${lobby.code.slice(0, 3)}-${lobby.code.slice(3)} • ${lobby.players.length} PLAYERS`
                  : 'OPENING VOTE'}
            </span>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center px-4 py-8 sm:px-6">
        {/* Top-Center Glowing Countdown + Depleting Pixel Bar */}
        <div className="mb-8 flex w-full max-w-lg flex-col items-center text-center">
          <p className="mb-2 inline-flex items-center gap-2 font-pixel text-[0.6rem] sm:text-[0.7rem] uppercase tracking-wider text-electric-cyan">
            <PixelStarIcon className="h-3.5 w-3.5" />
            <span>OPENING SENTENCE VOTING</span>
            <PixelStarIcon className="h-3.5 w-3.5" />
          </p>

          <div
            data-testid="voting-countdown"
            className={`font-silk text-4xl sm:text-5xl font-bold tracking-[0.15em] ${
              secondsLeft <= 10 && !voteState?.isResolved
                ? 'animate-pulse text-warning-amber drop-shadow-[0_0_18px_rgba(251,191,36,0.75)]'
                : 'text-electric-cyan drop-shadow-[0_0_16px_rgba(56,189,248,0.55)]'
            }`}
          >
            {formatCountdown(secondsLeft)}
          </div>

          {/* Depleting Pixel Progress Bar */}
          <div
            role="progressbar"
            aria-label="Voting countdown progress"
            aria-valuemin={0}
            aria-valuemax={durationSeconds}
            aria-valuenow={secondsLeft}
            className="mt-3 h-4 w-full border-2 border-slate-pillar bg-space-black/90 p-0.5"
          >
            <div
              className={`h-full transition-[width] duration-200 ${
                secondsLeft <= 10 ? 'bg-warning-amber' : 'bg-electric-cyan'
              }`}
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          {/* Live Vote Progress & Remaining Players Indicator */}
          {voteState && totalVoters > 0 && (
            <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
              <span
                data-testid="voting-progress-count"
                className="border border-electric-cyan/60 bg-midnight-navy/90 px-2.5 py-1 font-pixel text-[0.55rem] uppercase text-electric-cyan"
              >
                {votedCount} / {totalVoters} VOTED
              </span>
              {!voteState.isResolved && remainingPlayers.length > 0 && (
                <span
                  data-testid="voting-remaining-players"
                  className="border border-slate-pillar bg-space-black/80 px-2.5 py-1 font-silk text-xs text-warning-amber"
                >
                  Waiting for: {remainingPlayers.map((p) => p.name).join(', ')}
                </span>
              )}
              {(voteState.isResolved || allPlayersVoted) && (
                <span className="border border-success-mint bg-success-mint/15 px-2.5 py-1 font-pixel text-[0.55rem] uppercase text-success-mint">
                  {allPlayersVoted ? 'ALL PLAYERS VOTED!' : "TIME'S UP!"}
                </span>
              )}
            </div>
          )}

          <h1 className="mt-4 font-pixel text-xs sm:text-sm uppercase tracking-wider text-pure-white">
            {voteState?.isResolved
              ? voteState.wasTie
                ? 'TIE-BREAKER WINNER SELECTED!'
                : 'WINNING OPENER SELECTED!'
              : 'PICK THE OPENING SENTENCE!'}
          </h1>
        </div>

        {/* 2x2 Grid of Chunky Cosmic-Navy Starter Cards */}
        {voteState && (
          <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-2">
            {voteState.options.map((option, idx) => {
              const voteCount = counts[option.id] ?? 0;
              const isSelected = mySelectedId === option.id;
              const isWinner =
                voteState.isResolved && voteState.winningStarterId === option.id;

              return (
                <motion.button
                  key={option.id}
                  type="button"
                  disabled={isLocked}
                  aria-pressed={isSelected}
                  onClick={() => handleVote(option.id)}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{
                    opacity: voteState.isResolved && !isWinner ? 0.45 : 1,
                    y: 0,
                    scale: isWinner ? 1.02 : 1,
                  }}
                  whileHover={!isLocked ? { y: -3 } : undefined}
                  whileTap={!isLocked ? { scale: 0.98 } : undefined}
                  transition={{ duration: 0.22, delay: idx * 0.05 }}
                  className={`flex flex-col justify-between gap-4 border-2 p-5 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-glow disabled:cursor-default ${
                    isWinner
                      ? 'border-success-mint bg-midnight-navy shadow-[0_0_28px_rgba(74,222,128,0.55)]'
                      : isSelected
                        ? 'border-sky-glow bg-midnight-navy shadow-[0_0_22px_rgba(124,200,255,0.45)]'
                        : 'border-slate-pillar bg-midnight-navy/90 hover:border-electric-cyan/90 hover:shadow-[0_0_16px_rgba(56,189,248,0.25)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="border border-slate-pillar bg-space-black/80 px-2 py-0.5 font-pixel text-[0.55rem] uppercase text-muted-star">
                      {option.genre}
                    </span>

                    <div className="flex items-center gap-2">
                      {isWinner && (
                        <span className="border border-success-mint bg-success-mint/20 px-2 py-0.5 font-pixel text-[0.55rem] uppercase text-success-mint">
                          {voteState.wasTie ? 'TIE-BREAKER WINNER!' : 'WINNING OPENER!'}
                        </span>
                      )}
                      <span
                        data-testid={`vote-count-${option.id}`}
                        className={`border px-2 py-0.5 font-pixel text-[0.55rem] uppercase ${
                          voteCount > 0
                            ? 'border-electric-cyan bg-electric-cyan/15 text-electric-cyan'
                            : 'border-slate-pillar bg-space-black/80 text-muted-star'
                        }`}
                      >
                        {voteCount} {voteCount === 1 ? 'VOTE' : 'VOTES'}
                      </span>
                    </div>
                  </div>

                  <p className="font-silk text-base sm:text-lg leading-relaxed text-pure-white">
                    &ldquo;{option.text}&rdquo;
                  </p>
                </motion.button>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};
