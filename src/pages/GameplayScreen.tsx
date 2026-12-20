import React, { useEffect, useState } from 'react';
import { AvatarDisplay } from '../components/AvatarDisplay';
import { CommitTimeline } from '../components/CommitTimeline';
import { HostConsole } from '../components/HostConsole';
import { PixelButton } from '../components/PixelButton';
import { PixelStarIcon } from '../components/PixelIcons';
import { StarfieldBg } from '../components/StarfieldBg';
import { ThemeToggle } from '../components/ThemeToggle';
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

  const activePlayerId =
    gameplay && gameplay.phase !== 'round-end' && gameplay.phase !== 'finished'
      ? gameplay.turnOrder[gameplay.currentTurnIndex] ?? null
      : null;
  const activePlayer = players.find((p) => p.id === activePlayerId) ?? null;
  const isMyTurn = Boolean(activePlayerId && activePlayerId === currentPlayerId);
  const canControlCurrentTurn =
    isSolo || (Boolean(settings.allowPlayerTurns) ? isMyTurn : isHost);
  const isCpuTurn = Boolean(
    isSolo &&
      gameplay &&
      activePlayer &&
      activePlayer.id === CPU_PLAYER_ID &&
      (gameplay.phase === 'word-decision' || gameplay.phase === 'active-turn'),
  );
  const showInteractiveConsole =
    Boolean(gameplay) &&
    !isCpuTurn &&
    (gameplay?.phase === 'round-end' ? isHost : canControlCurrentTurn);

  // Live read-only countdown timer for any viewer in VIEW-ONLY status bar during active-turn
  const [viewOnlySecondsLeft, setViewOnlySecondsLeft] = useState<number>(() =>
    computeRemainingSeconds(gameplay?.turnStartedAt ?? null, settings.turnTimer),
  );

  const isUnlimitedTimer = settings.turnTimer <= 0;

  useEffect(() => {
    if (showInteractiveConsole || isCpuTurn || isUnlimitedTimer || gameplay?.phase !== 'active-turn') {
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
  }, [showInteractiveConsole, isCpuTurn, isUnlimitedTimer, gameplay?.phase, gameplay?.turnStartedAt, settings.turnTimer]);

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
        speedMultiplier: scored.speedMultiplier,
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
    if (!gameplay || !canControlCurrentTurn || gameplay.phase !== 'word-decision') return;
    const nextGameplay: GameplayState = {
      ...gameplay,
      phase: 'active-turn',
      wordDecision: decision,
      turnStartedAt: Date.now(),
    };
    persistUpdate(nextGameplay, players);
  };

  const handleStartTurn = () => {
    if (!gameplay || !canControlCurrentTurn || gameplay.phase !== 'word-decision' || gameplay.rolledWord) return;
    const nextGameplay: GameplayState = {
      ...gameplay,
      phase: 'active-turn',
      wordDecision: 'none',
      turnStartedAt: Date.now(),
    };
    persistUpdate(nextGameplay, players);
  };

  const handleSubmitSentence = (sentence: string, timedOut = false) => {
    if (!gameplay || !canControlCurrentTurn || gameplay.phase !== 'active-turn' || !activePlayer) return;

    const decision = gameplay.wordDecision ?? 'none';
    const isUnlimited = settings.turnTimer <= 0;
    const elapsedSeconds =
      !isUnlimited && gameplay.turnStartedAt !== null
        ? Math.max(0, (Date.now() - gameplay.turnStartedAt) / 1000)
        : settings.turnTimer;
    const secondsRemaining = isUnlimited
      ? undefined
      : Math.max(0, settings.turnTimer - elapsedSeconds);

    const scored = scoreTurnSubmission({
      sentence,
      wordDecision: decision,
      assignedWord: gameplay.rolledWord,
      timedOut,
      secondsRemaining,
      turnTimerSeconds: settings.turnTimer,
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
      speedMultiplier: scored.speedMultiplier,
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
    <div className="relative flex min-h-screen w-full flex-col overflow-x-hidden pb-64 sm:pb-48">
      <StarfieldBg />

      {/* Top Pinned Header */}
      <header className="sticky top-0 z-20 w-full border-b-2 border-slate-pillar/80 bg-space-black/90 backdrop-blur-[2px]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-3 py-2.5 sm:px-6 sm:py-3">
          <PixelButton
            variant="ghost"
            onClick={handleBack}
            className="min-h-[38px] px-2.5 py-2 text-[0.6rem] sm:px-3 sm:text-[0.65rem]"
          >
            &lt; BACK TO LANDING
          </PixelButton>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3 font-pixel text-[0.58rem] sm:text-[0.65rem] uppercase tracking-wider text-electric-cyan">
            <span data-testid="gameplay-round-indicator">
              ROUND {gameplay?.round ?? 1}
            </span>
            <span className="text-slate-pillar">|</span>
            <span data-testid="gameplay-turn-progress">TURN {turnProgress}</span>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 gap-4 px-3 py-4 sm:px-6 sm:py-6 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start lg:gap-6">
        {/* Main Story Column (Completely Unobstructed) */}
        <div className="min-w-0 space-y-4 sm:space-y-5">
          {/* Pinned Opening Sentence Banner */}
          <section
            aria-label="Pinned opening sentence"
            className="pixel-frame-cyan bg-midnight-navy/95 p-3.5 sm:p-5"
          >
            <div className="mb-1.5 flex items-center gap-2 font-pixel text-[0.55rem] sm:text-[0.6rem] uppercase tracking-wider text-electric-cyan">
              <PixelStarIcon className="h-3.5 w-3.5" />
              <span>PINNED OPENING SENTENCE</span>
            </div>
            <p
              data-testid="pinned-opening-sentence"
              className="font-silk text-sm sm:text-lg leading-relaxed text-pure-white"
            >
              {activeOpener ? activeOpener.text : 'Preparing story starter...'}
            </p>
          </section>

          {/* Center Scroll Area: Straight Vertical Git-Commit Story Timeline */}
          <CommitTimeline commits={gameplay?.commits ?? []} />
        </div>

        {/* Right Sidebar Scoreboard on Desktop / Compact Swipeable Score Rail on Mobile */}
        {players.length > 0 && (
          <aside
            aria-label="Live player scores"
            data-testid="scoreboard-sidebar"
            className="pixel-frame-cyan bg-midnight-navy/92 p-3 sm:p-4 lg:sticky lg:top-20"
          >
            <div className="mb-2.5 flex items-center justify-between gap-2 border-b-2 border-slate-pillar pb-2">
              <h2 className="flex items-center gap-1.5 font-pixel text-[0.58rem] sm:text-[0.65rem] uppercase tracking-wider text-electric-cyan">
                <PixelStarIcon className="h-3.5 w-3.5" />
                <span>SCOREBOARD</span>
              </h2>
              <span className="border border-slate-pillar bg-space-black/80 px-1.5 py-0.5 font-pixel text-[0.5rem] uppercase text-muted-star">
                {players.length} {players.length === 1 ? 'PLAYER' : 'PLAYERS'}
              </span>
            </div>

            <div className="pixel-scrollbar flex flex-nowrap gap-2 overflow-x-auto pb-1 lg:max-h-[calc(100vh-16rem)] lg:flex-col lg:overflow-x-visible lg:overflow-y-auto lg:pb-0">
              {[...players]
                .sort((a, b) => b.points - a.points)
                .map((p, rankIdx) => {
                  const isActive = p.id === activePlayerId;
                  return (
                    <div
                      key={p.id}
                      data-testid={`score-pill-${p.id}`}
                      className={`flex shrink-0 items-center justify-between gap-2.5 border-2 px-2.5 py-2 font-silk text-xs sm:text-sm transition-colors lg:w-full ${
                        isActive
                          ? 'border-sky-glow bg-sky-glow/15 text-pure-white shadow-[0_0_12px_rgb(var(--sv-electric-cyan)/0.3)]'
                          : 'border-slate-pillar bg-space-black/75 text-muted-star'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <span className="font-pixel text-[0.5rem] text-warning-amber">
                          #{rankIdx + 1}
                        </span>
                        <AvatarDisplay
                          avatarType={p.avatarType}
                          avatarValue={p.avatarValue}
                          alt={`${p.name} avatar`}
                          sizeClass="w-7 h-7"
                        />
                        <span className="max-w-[100px] truncate font-bold text-pure-white lg:max-w-[115px]">
                          {p.name}
                        </span>
                      </div>

                      <div className="flex shrink-0 items-center gap-1.5">
                        {isActive && (
                          <span
                            aria-label="Active speaker"
                            className="h-2 w-2 animate-pulse bg-success-mint shadow-[0_0_6px_rgba(74,222,128,0.9)]"
                          />
                        )}
                        <span className="font-pixel text-[0.55rem] text-electric-cyan">
                          {p.points} PTS
                        </span>
                      </div>
                    </div>
                  );
                })}
            </div>
          </aside>
        )}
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
              CPU AUTO-TURN
            </span>
          </div>
        </aside>
      )}

      {gameplay && showInteractiveConsole && (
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

      {gameplay && !showInteractiveConsole && !isCpuTurn && (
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
                    !isUnlimitedTimer && viewOnlySecondsLeft <= 10
                      ? 'border-warning-amber bg-warning-amber/15 text-warning-amber'
                      : 'border-electric-cyan bg-midnight-navy text-electric-cyan'
                  }`}
                >
                  {isUnlimitedTimer ? '∞' : formatCountdown(viewOnlySecondsLeft)}
                </div>
              )}
              <p className="font-silk text-xs text-muted-star">
                {settings.allowPlayerTurns
                  ? `Waiting for ${activePlayer?.name ?? 'the active player'} to play from their device...`
                  : "Speak your line through the Host's device."}
              </p>
            </div>
          </div>
        </aside>
      )}
    </div>
  );
};
