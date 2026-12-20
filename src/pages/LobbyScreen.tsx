import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { AvatarDisplay } from '../components/AvatarDisplay';
import { PartySettingsPanel } from '../components/PartySettingsPanel';
import { PixelButton } from '../components/PixelButton';
import { PixelStarIcon } from '../components/PixelIcons';
import { StarfieldBg } from '../components/StarfieldBg';
import { ThemeToggle } from '../components/ThemeToggle';
import { MAX_LOBBY_PLAYERS } from '../services/realtime';
import { evaluateStartGate, useLobbyStore } from '../store/useLobbyStore';
import { useNavigationStore } from '../store/useNavigationStore';
import { usePlayerStore } from '../store/usePlayerStore';

function formatPartyCode(code: string): string {
  if (code.length !== 6) return code;
  return `${code.slice(0, 3)}-${code.slice(3)}`;
}

export const LobbyScreen: React.FC = () => {
  const { lobby, updateSettings, toggleReady, startGame, leaveLobby } = useLobbyStore();
  const currentPlayerId = usePlayerStore((state) => state.id);
  const setActiveScreen = useNavigationStore((state) => state.setActiveScreen);

  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearCopyTimer = useCallback(() => {
    if (copyTimerRef.current !== null) {
      clearTimeout(copyTimerRef.current);
      copyTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearCopyTimer();
  }, [clearCopyTimer]);

  // Synchronized transition: advance all connected players when host starts the game
  useEffect(() => {
    if (lobby?.status === 'in-progress') {
      setActiveScreen('voting');
    }
  }, [lobby?.status, setActiveScreen]);

  if (!lobby) {
    return null;
  }

  const isHost = lobby.hostId === currentPlayerId;
  const currentPlayer = lobby.players.find((p) => p.id === currentPlayerId);
  const isCurrentPlayerReady = Boolean(currentPlayer?.isReady);
  const startGate = evaluateStartGate(lobby);

  const handleCopyCode = async () => {
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(lobby.code);
      }
    } catch {
      // Clipboard may be unavailable in restricted contexts; still confirm action
    }
    clearCopyTimer();
    setCopied(true);
    copyTimerRef.current = setTimeout(() => {
      setCopied(false);
      copyTimerRef.current = null;
    }, 2000);
  };

  const handleBack = async () => {
    await leaveLobby(currentPlayerId);
    setActiveScreen('landing');
  };

  const handleStartGame = async () => {
    const result = await startGame(currentPlayerId);
    if (result.ok) {
      setActiveScreen('voting');
    }
  };

  return (
    <div className="relative flex min-h-screen w-full flex-col overflow-x-hidden">
      <StarfieldBg />

      {/* Top Bar: < BACK | PARTY CODE: XXX-XXX (copyable) | X / 25 PLAYERS */}
      <header className="relative z-20 w-full border-b-2 border-slate-pillar/80 bg-space-black/85 backdrop-blur-[2px]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <PixelButton
            variant="ghost"
            onClick={handleBack}
            className="px-3 py-2 text-[0.65rem]"
          >
            &lt; BACK
          </PixelButton>

          <div className="pixel-code-pill flex items-center gap-3 px-3 py-1.5 sm:px-4">
            <span className="font-pixel text-[0.6rem] uppercase tracking-wider text-muted-star">
              PARTY CODE:
            </span>
            <span
              data-testid="lobby-party-code"
              className="font-silk text-lg sm:text-xl font-bold tracking-[0.15em] text-electric-cyan"
            >
              {formatPartyCode(lobby.code)}
            </span>
            <button
              type="button"
              onClick={handleCopyCode}
              aria-label="Copy party code"
              className="pixel-btn-secondary px-2.5 py-1 font-pixel text-[0.55rem] uppercase focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-glow"
            >
              {copied ? 'COPIED!' : 'COPY'}
            </button>
          </div>

          <div className="flex items-center gap-2.5">
            <div
              data-testid="lobby-player-count"
              className="font-pixel text-[0.6rem] sm:text-xs uppercase tracking-wider text-pure-white"
            >
              {lobby.players.length} / {MAX_LOBBY_PLAYERS} PLAYERS
            </div>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Main 2-Column Layout (65% / 35% desktop, stacked on mobile) */}
      <main className="relative z-10 mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[1.85fr_1fr] lg:px-8">
        {/* Left: Player Roster Grid + Ready & Start Controls */}
        <section
          aria-label="Player roster"
          className="pixel-frame flex flex-col justify-between gap-5 bg-midnight-navy/85 p-5"
        >
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-slate-pillar pb-3">
              <h1 className="flex items-center gap-2 font-pixel text-xs sm:text-sm uppercase tracking-wider text-pure-white">
                <PixelStarIcon className="h-4 w-4 text-electric-cyan" />
                <span>PARTY LOBBY</span>
              </h1>
              <span
                data-testid="lobby-ready-counter"
                className={`border px-2.5 py-1 font-pixel text-[0.6rem] uppercase ${
                  startGate.canStart
                    ? 'border-success-mint bg-success-mint/15 text-success-mint'
                    : 'border-slate-pillar bg-space-black/80 text-electric-cyan'
                }`}
              >
                {startGate.readyCount} / {startGate.totalPlayers} READY
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {lobby.players.map((player, idx) => (
                <motion.div
                  key={player.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2, delay: Math.min(idx * 0.04, 0.3) }}
                  className={`flex items-center justify-between gap-3 border-2 bg-space-black/80 p-3 transition-colors ${
                    player.isReady
                      ? 'border-success-mint/70 shadow-[0_0_12px_rgba(74,222,128,0.18)]'
                      : 'border-slate-pillar'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <AvatarDisplay
                      avatarType={player.avatarType}
                      avatarValue={player.avatarValue}
                      alt={`${player.name} avatar`}
                      sizeClass="w-12 h-12"
                    />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="truncate font-silk text-sm sm:text-base font-bold text-pure-white">
                          {player.name}
                        </span>
                        {player.isHost && (
                          <span className="border border-sky-glow bg-sky-glow/20 px-1.5 py-0.5 font-pixel text-[0.5rem] uppercase text-sky-glow">
                            HOST
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <span
                    className={`shrink-0 border px-2 py-1 font-pixel text-[0.55rem] uppercase ${
                      player.isReady
                        ? 'border-success-mint bg-success-mint/15 text-success-mint shadow-[0_0_8px_rgba(74,222,128,0.3)]'
                        : 'border-slate-pillar bg-midnight-navy text-muted-star'
                    }`}
                  >
                    {player.isReady ? 'READY' : 'WAITING...'}
                  </span>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Bottom Action Area: READY UP / UNREADY + Host-Only START GAME */}
          <div className="space-y-3 border-t-2 border-slate-pillar pt-4">
            <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
              <PixelButton
                variant={isCurrentPlayerReady ? 'ghost' : 'secondary'}
                onClick={() => void toggleReady(currentPlayerId)}
                className="w-full sm:flex-1 py-3.5"
              >
                {isCurrentPlayerReady ? 'UNREADY' : 'READY UP'}
              </PixelButton>

              {isHost ? (
                <PixelButton
                  variant="primary"
                  disabled={!startGate.canStart}
                  onClick={() => void handleStartGame()}
                  className={`w-full sm:flex-1 py-3.5 ${startGate.canStart ? 'animate-cta-pulse' : ''}`}
                >
                  START GAME
                </PixelButton>
              ) : (
                <div
                  role="status"
                  className="flex w-full items-center justify-center border-2 border-slate-pillar bg-space-black/70 px-4 py-3 text-center font-pixel text-[0.6rem] uppercase tracking-wide text-muted-star sm:flex-1"
                >
                  {isCurrentPlayerReady
                    ? 'WAITING FOR HOST TO START...'
                    : 'CLICK READY UP WHEN SET'}
                </div>
              )}
            </div>

            {isHost && startGate.blockReason && (
              <p
                data-testid="start-gate-hint"
                role="status"
                className="text-center font-silk text-xs sm:text-sm text-warning-amber"
              >
                {startGate.blockReason}
              </p>
            )}
          </div>
        </section>

        {/* Right: Party Settings Panel */}
        <PartySettingsPanel
          settings={lobby.settings}
          isHost={isHost}
          onChange={(partial) => void updateSettings(currentPlayerId, partial)}
        />
      </main>
    </div>
  );
};
