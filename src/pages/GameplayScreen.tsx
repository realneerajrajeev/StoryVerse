import React, { useEffect, useState } from 'react';
import { AvatarDisplay } from '../components/AvatarDisplay';
import { CommitTimeline } from '../components/CommitTimeline';
import { HostConsole } from '../components/HostConsole';
import { PixelButton } from '../components/PixelButton';
import { PixelStarIcon } from '../components/PixelIcons';
import { StarfieldBg } from '../components/StarfieldBg';
import { CPU_PLAYER_ID, generateCpuResponse } from '../engine/cpuEngine';
import {
  advanceToNextTurnOrRoundEnd,
  scoreTurnSubmission,
  startNextRoundState,
} from '../engine/turnEngine';
import { useGameStore } from '../store/useGameStore';
import { DEFAULT_PARTY_SETTINGS, useLobbyStore } from '../store/useLobbyStore';
import { useNavigationStore } from '../store/useNavigationStore';
import { usePlayerStore } from '../store/usePlayerStore';
import type { GameplayState, Player, StoryCommit } from '../types/game';

function computeRemainingSeconds(
  turnStartedAt: number | null,
  turnTimerSeconds: number,
): number {
  if (turnStartedAt === null) return turnTimerSeconds;
  const elapsed = Math.floor((Date.now() - turnStartedAt) / 1000);
  return Math.max(0, turnTimerSeconds - elapsed);
}

function formatCountdown(seconds: number): string {
  return `00:${seconds.toString().padStart(2, '0')}`;
}

export const GameplayScreen: React.FC = () => {
  const { lobby, syncGameplay, leaveLobby } = useLobbyStore();
  const {
    mode,
    openingSentence,
    soloGameplay,
    soloPlayers,
    soloSettings,
    usedCpuTemplateIds,
    recordCpuTemplateUsed,
    setSoloGameplay,
    resetGame,
  } = useGameStore();
  const currentPlayerId = usePlayerStore((state) => state.id);
  const setActiveScreen = useNavigationStore((state) => state.setActiveScreen);

  const isSolo = !lobby && mode === '1v1-cpu';
  const activeOpener = lobby?.openingSentence ?? openingSentence;
  const gameplay = isSolo ? soloGameplay : lobby?.gameplay ?? null;
  const players = isSolo ? soloPlayers : lobby?.players ?? [];
  const settings = isSolo ? soloSettings : lobby?.settings ?? DEFAULT_PARTY_SETTINGS;
  const isHost = isSolo || lobby?.hostId === currentPlayerId;

  // Synchronized transition: advance all connected players to ResultsScreen when host ends story
  useEffect(() => {
    if (gameplay?.phase === 'finished') {
      setActiveScreen('results');
    }
  }, [gameplay?.phase, setActiveScreen]);

  // Live read-only countdown timer for non-host VIEW-ONLY status bar during active-turn
  const [viewOnlySecondsLeft, setViewOnlySecondsLeft] = useState<number>(() =>
    computeRemainingSeconds(gameplay?.turnStartedAt ?? null, settings.turnTimer),
  );

  useEffect(() => {
    if (isHost || gameplay?.phase !== 'active-turn') {
      setViewOnlySecondsLeft(settings.turnTimer);
      return;
    }

    const updateRemaining = () => {
      setViewOnlySecondsLeft(
        computeRemainingSeconds(gameplay.turnStartedAt, settings.turnTimer),
      );
    };

    updateRemaining();
    const intervalId = window.setInterval(updateRemaining, 250);
    return () => {
      window.clearInterval(intervalId);
    };
  }, [isHost, gameplay?.phase, gameplay?.turnStartedAt, settings.turnTimer]);

  const activePlayerId =
    gameplay && gameplay.phase !== 'round-end' && gameplay.phase !== 'finished'
      ? gameplay.turnOrder[gameplay.currentTurnIndex] ?? null
      : null;
  const activePlayer = players.find((p) => p.id === activePlayerId) ?? null;
  const isCpuTurn = Boolean(
    isSolo &&
      gameplay &&
      activePlayer &&
      activePlayer.id === CPU_PLAYER_ID &&
      (gameplay.phase === 'word-decision' || gameplay.phase === 'active-turn'),
  );

  // Automatic local StoryBot CPU turn execution (~1s thinking pause, cancelled cleanly on unmount)
  useEffect(() => {
    if (!isCpuTurn || !gameplay || !activePlayer) return;

    const timeoutId = window.setTimeout(() => {
      const lastSentence =
        [...gameplay.commits]
          .reverse()
          .find((c) => c.sentence.trim().length > 0)?.sentence ?? '';

      const cpuResult = generateCpuResponse({
        previousSentence: lastSentence,
        openingSentence: activeOpener?.text ?? '',
        assignedWord: gameplay.rolledWord,
        usedTemplateIds: usedCpuTemplateIds,
      });

      recordCpuTemplateUsed(cpuResult.templateId);

      const scored = scoreTurnSubmission({
        sentence: cpuResult.sentence,
        wordDecision: cpuResult.wordDecision,
        assignedWord: gameplay.rolledWord,
        timedOut: false,
      });

      const cpuCommit: StoryCommit = {
        id: `commit-r${gameplay.round}-t${gameplay.currentTurnIndex + 1}-${Date.now()}`,
        round: gameplay.round,
        turnNumber: gameplay.currentTurnIndex + 1,
        playerId: activePlayer.id,
        playerName: activePlayer.name,
        avatarType: activePlayer.avatarType,
        avatarValue: activePlayer.avatarValue,
        sentence: cpuResult.sentence,
        assignedWord: gameplay.rolledWord,
        wordDecision: cpuResult.wordDecision,
        wordUsed: scored.wordUsed,
        pointsDelta: scored.pointsDelta,
        timedOut: false,
        createdAt: Date.now(),
      };

      const updatedPlayers = players.map((p) =>
        p.id === activePlayer.id ? { ...p, points: p.points + scored.pointsDelta } : p,
      );

      const withCommit: GameplayState = {
        ...gameplay,
        commits: [...gameplay.commits, cpuCommit],
      };
      const nextGameplay = advanceToNextTurnOrRoundEnd(withCommit, settings);
      setSoloGameplay(nextGameplay, updatedPlayers);
    }, 1000);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [
    isCpuTurn,
    gameplay,
    activePlayer,
    activeOpener?.text,
    usedCpuTemplateIds,
    recordCpuTemplateUsed,
    players,
    settings,
    setSoloGameplay,
  ]);

  const persistUpdate = (nextGameplay: GameplayState, nextPlayers: Player[]) => {
    if (isSolo) {
      setSoloGameplay(nextGameplay, nextPlayers);
    } else if (lobby) {
      void syncGameplay(currentPlayerId, nextGameplay, nextPlayers);
    }
  };

  const handleWordDecision = (decision: 'accepted' | 'skipped') => {
    if (!gameplay || !isHost || gameplay.phase !== 'word-decision') return;
    const nextGameplay: GameplayState = {
      ...gameplay,
      phase: 'active-turn',
      wordDecision: decision,
      turnStartedAt: Date.now(),
    };
    persistUpdate(nextGameplay, players);
  };

  const handleStartTurn = () => {
    if (!gameplay || !isHost || gameplay.phase !== 'word-decision' || gameplay.rolledWord) return;
    const nextGameplay: GameplayState = {
      ...gameplay,
      phase: 'active-turn',
      wordDecision: 'none',
      turnStartedAt: Date.now(),
    };
    persistUpdate(nextGameplay, players);
  };

  const handleSubmitSentence = (sentence: string, timedOut = false) => {
    if (!gameplay || !isHost || gameplay.phase !== 'active-turn' || !activePlayer) return;

    const decision = gameplay.wordDecision ?? 'none';
    const scored = scoreTurnSubmission({
      sentence,
      wordDecision: decision,
      assignedWord: gameplay.rolledWord,
      timedOut,
    });

    const newCommit: StoryCommit = {
      id: `commit-r${gameplay.round}-t${gameplay.currentTurnIndex + 1}-${Date.now()}`,
      round: gameplay.round,
      turnNumber: gameplay.currentTurnIndex + 1,
      playerId: activePlayer.id,
      playerName: activePlayer.name,
      avatarType: activePlayer.avatarType,
      avatarValue: activePlayer.avatarValue,
      sentence: scored.timedOut ? '' : sentence.trim(),
      assignedWord: gameplay.rolledWord,
      wordDecision: decision,
      wordUsed: scored.wordUsed,
      pointsDelta: scored.pointsDelta,
      timedOut: scored.timedOut,
      createdAt: Date.now(),
    };

    const updatedPlayers = players.map((p) =>
      p.id === activePlayer.id ? { ...p, points: p.points + scored.pointsDelta } : p,
    );

    const withCommit: GameplayState = {
      ...gameplay,
      commits: [...gameplay.commits, newCommit],
    };
    const nextGameplay = advanceToNextTurnOrRoundEnd(withCommit, settings);
    persistUpdate(nextGameplay, updatedPlayers);
  };

  const handleNextRound = () => {
    if (!gameplay || !isHost || gameplay.phase !== 'round-end') return;
    const rawNext = startNextRoundState(gameplay, players, settings);
    const nextGameplay: GameplayState = isSolo
      ? { ...rawNext, turnOrder: players.map((p) => p.id) }
      : rawNext;
    persistUpdate(nextGameplay, players);
  };

  const handleEndStory = () => {
    if (!gameplay || !isHost) return;
    const finishedGameplay: GameplayState = {
      ...gameplay,
      phase: 'finished',
    };
    persistUpdate(finishedGameplay, players);
    setActiveScreen('results');
  };

  const handleBack = async () => {
    if (lobby) {
      await leaveLobby(currentPlayerId);
    }
    resetGame();
    setActiveScreen('landing');
  };

  const turnProgress = gameplay
    ? `${Math.min(gameplay.currentTurnIndex + 1, gameplay.turnOrder.length)} / ${gameplay.turnOrder.length}`
    : '0 / 0';

  return (
    <div className="relative flex min-h-screen w-full flex-col overflow-x-hidden pb-52 sm:pb-44">
      <StarfieldBg />

      {/* Top Pinned Header */}
      <header className="sticky top-0 z-20 w-full border-b-2 border-slate-pillar/80 bg-space-black/90 backdrop-blur-[2px]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <PixelButton
            variant="ghost"
            onClick={handleBack}
            className="px-3 py-2 text-[0.65rem]"
          >
            &lt; BACK TO LANDING
          </PixelButton>

          <div className="flex flex-wrap items-center gap-3 font-pixel text-[0.6rem] sm:text-[0.65rem] uppercase tracking-wider text-electric-cyan">
            <span data-testid="gameplay-round-indicator">
              ROUND {gameplay?.round ?? 1}
            </span>
            <span className="text-slate-pillar">|</span>
            <span data-testid="gameplay-turn-progress">TURN {turnProgress}</span>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col gap-5 px-4 py-6 sm:px-6">
        {/* Pinned Opening Sentence Banner */}
        <section
          aria-label="Pinned opening sentence"
          className="pixel-frame-cyan bg-midnight-navy/95 p-4 sm:p-5"
        >
          <div className="mb-1.5 flex items-center gap-2 font-pixel text-[0.6rem] uppercase tracking-wider text-electric-cyan">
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

        {/* Live Cumulative Scores Strip */}
        {players.length > 0 && (
          <section aria-label="Live player scores" className="flex flex-wrap gap-2">
            {players.map((p) => {
              const isActive = p.id === activePlayerId;
              return (
                <div
                  key={p.id}
                  data-testid={`score-pill-${p.id}`}
                  className={`flex items-center gap-2 border-2 px-3 py-1.5 font-silk text-xs sm:text-sm ${
                    isActive
                      ? 'border-sky-glow bg-sky-glow/15 text-pure-white'
                      : 'border-slate-pillar bg-midnight-navy/80 text-muted-star'
                  }`}
                >
                  <span className="font-bold">{p.name}</span>
                  <span className="font-pixel text-[0.6rem] text-electric-cyan">
                    {p.points} PTS
                  </span>
                </div>
              );
            })}
          </section>
        )}

        {/* Center Scroll Area: Straight Vertical Git-Commit Story Timeline */}
        <CommitTimeline commits={gameplay?.commits ?? []} />
      </main>

      {/* Bottom Fixed Area: CPU Thinking Bar, Host Console, OR Strict Non-Host VIEW-ONLY Status Bar */}
      {gameplay && isCpuTurn && (
        <aside
          aria-label="StoryBot CPU thinking"
          data-testid="cpu-thinking-bar"
          className="fixed bottom-0 left-0 right-0 z-30 border-t-2 border-electric-cyan bg-space-black/95 px-4 py-4 backdrop-blur-[3px] sm:px-6"
        >
          <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <AvatarDisplay
                avatarType="preset"
                avatarValue="robot"
                alt="StoryBot CPU avatar"
                sizeClass="w-10 h-10"
              />
              <div className="space-y-1">
                <p className="font-pixel text-xs sm:text-sm uppercase tracking-wider text-electric-cyan">
                  STORYBOT CPU IS THINKING...
                </p>
                {gameplay.rolledWord && (
                  <p className="font-silk text-xs sm:text-sm text-sky-glow">
                    Rolled Word: <strong>{gameplay.rolledWord.word.toUpperCase()}</strong> &mdash;{' '}
                    {gameplay.rolledWord.definition}
                  </p>
                )}
              </div>
            </div>
            <span className="border border-electric-cyan/70 bg-midnight-navy px-2.5 py-1 font-pixel text-[0.55rem] uppercase text-pure-white">
              1V1 AUTO-TURN
            </span>
          </div>
        </aside>
      )}

      {gameplay && isHost && !isCpuTurn && (
        <HostConsole
          gameplay={gameplay}
          activePlayer={activePlayer}
          turnTimerSeconds={settings.turnTimer}
          onStartTurn={handleStartTurn}
          onAcceptWord={() => handleWordDecision('accepted')}
          onSkipWord={() => handleWordDecision('skipped')}
          onSubmitSentence={handleSubmitSentence}
          onNextRound={handleNextRound}
          onEndStory={handleEndStory}
        />
      )}

      {gameplay && !isHost && (
        <aside
          aria-label="View-only status"
          data-testid="view-only-bar"
          className="fixed bottom-0 left-0 right-0 z-30 border-t-2 border-slate-pillar bg-space-black/95 px-4 py-3.5 backdrop-blur-[3px] sm:px-6"
        >
          <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="border border-slate-pillar bg-midnight-navy px-2 py-0.5 font-pixel text-[0.55rem] uppercase text-muted-star">
                  VIEW-ONLY
                </span>
                {gameplay.phase === 'round-end' ? (
                  <span className="font-pixel text-xs uppercase text-success-mint">
                    ROUND {gameplay.round} COMPLETE &mdash; WAITING FOR HOST...
                  </span>
                ) : (
                  <span className="font-pixel text-xs uppercase text-electric-cyan">
                    ACTIVE SPEAKER: <span className="text-pure-white">{activePlayer?.name}</span>
                  </span>
                )}
              </div>
              {gameplay.rolledWord && gameplay.phase !== 'round-end' && (
                <p className="font-silk text-xs sm:text-sm text-sky-glow">
                  Rolled Word: <strong>{gameplay.rolledWord.word.toUpperCase()}</strong> &mdash;{' '}
                  {gameplay.rolledWord.definition}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {gameplay.phase === 'active-turn' && (
                <div
                  data-testid="view-only-countdown"
                  aria-label="Turn countdown timer"
                  className={`border-2 px-3 py-1 font-pixel text-sm sm:text-base tracking-wider ${
                    viewOnlySecondsLeft <= 10
                      ? 'border-warning-amber bg-warning-amber/15 text-warning-amber'
                      : 'border-electric-cyan bg-midnight-navy text-electric-cyan'
                  }`}
                >
                  {formatCountdown(viewOnlySecondsLeft)}
                </div>
              )}
              <p className="font-silk text-xs text-muted-star">
                Speak your line through the Host&apos;s device.
              </p>
            </div>
          </div>
        </aside>
      )}
    </div>
  );
};
