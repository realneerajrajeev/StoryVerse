import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AvatarDisplay } from '../components/AvatarDisplay';
import { CelebrationStars } from '../components/CelebrationStars';
import { PixelButton } from '../components/PixelButton';
import { PixelCopyIcon, PixelStarIcon } from '../components/PixelIcons';
import { PixelStarRating } from '../components/PixelStarRating';
import { StarfieldBg } from '../components/StarfieldBg';
import { ThemeToggle } from '../components/ThemeToggle';
import { evaluateStory, formatFullStoryForCopy } from '../engine/criticEngine';
import { useGameStore } from '../store/useGameStore';
import { useLobbyStore } from '../store/useLobbyStore';
import { useNavigationStore } from '../store/useNavigationStore';
import { usePlayerStore } from '../store/usePlayerStore';

const PixelCrownIcon: React.FC<{ className?: string }> = ({ className = 'h-5 w-5' }) => (
  <svg
    viewBox="0 0 12 10"
    className={`pixelated ${className}`}
    aria-hidden="true"
  >
    <rect x="0" y="2" width="2" height="6" fill="#FACC15" />
    <rect x="2" y="4" width="2" height="4" fill="#FACC15" />
    <rect x="5" y="1" width="2" height="7" fill="#FACC15" />
    <rect x="8" y="4" width="2" height="4" fill="#FACC15" />
    <rect x="10" y="2" width="2" height="6" fill="#FACC15" />
    <rect x="0" y="8" width="12" height="2" fill="#38BDF8" />
  </svg>
);

export const ResultsScreen: React.FC = () => {
  const { lobby, leaveLobby } = useLobbyStore();
  const { mode, openingSentence, soloGameplay, soloPlayers, resetGame } = useGameStore();
  const currentPlayerId = usePlayerStore((state) => state.id);
  const setActiveScreen = useNavigationStore((state) => state.setActiveScreen);

  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'error'>('idle');
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const isSolo = !lobby && mode === '1v1-cpu';
  const players = isSolo ? soloPlayers : lobby?.players ?? [];
  const commits = isSolo ? soloGameplay?.commits ?? [] : lobby?.gameplay?.commits ?? [];
  const opener = lobby?.openingSentence ?? openingSentence;

  const report = useMemo(
    () =>
      evaluateStory({
        openingSentence: opener,
        commits,
        players,
      }),
    [opener, commits, players],
  );

  const validCommits = commits.filter(
    (c) => !c.timedOut && c.sentence.trim().length > 0,
  );

  const handleCopyFullStory = async () => {
    const formatted = formatFullStoryForCopy(opener, commits, report);
    try {
      if (!navigator.clipboard || typeof navigator.clipboard.writeText !== 'function') {
        throw new Error('Clipboard unavailable');
      }
      await navigator.clipboard.writeText(formatted);
      setCopyStatus('copied');
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopyStatus('idle');
      }, 2500);
    } catch {
      setCopyStatus('error');
    }
  };

  const handlePlayAgain = async () => {
    if (isSolo) {
      resetGame();
      setActiveScreen('solo-1v1');
      return;
    }

    if (lobby) {
      await leaveLobby(currentPlayerId);
    }
    resetGame();
    setActiveScreen('landing');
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
      <CelebrationStars />

      <header className="relative z-20 w-full border-b-2 border-slate-pillar/80 bg-space-black/85">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
          <PixelButton variant="ghost" onClick={handleBack} className="px-3 py-2 text-[0.65rem]">
            &lt; BACK TO LANDING
          </PixelButton>
          <div className="flex items-center gap-2.5">
            <span className="font-pixel text-[0.65rem] sm:text-xs uppercase text-electric-cyan">
              CRITICS &amp; AWARDS
            </span>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-4 py-8 sm:px-6">
        {/* Top Banner: STORY COMPLETE!, Critics Score, 5 Pixel Stars, Critic Quote */}
        <section className="pixel-frame-cyan bg-midnight-navy/95 p-6 sm:p-8 text-center">
          <p className="mb-2 inline-flex items-center gap-2 font-pixel text-[0.65rem] uppercase tracking-wider text-electric-cyan">
            <PixelStarIcon className="h-3.5 w-3.5" />
            <span>CRITICS VERDICT</span>
            <PixelStarIcon className="h-3.5 w-3.5" />
          </p>

          <h1 className="font-pixel text-xl sm:text-3xl uppercase text-pure-white">
            STORY COMPLETE!
          </h1>

          <div className="mt-5 flex flex-col items-center gap-3">
            <div
              data-testid="critics-score-value"
              className="font-pixel text-3xl sm:text-4xl text-sky-glow"
            >
              {report.criticsScore.toFixed(1)} <span className="text-lg text-muted-star">/ 10</span>
            </div>

            <PixelStarRating rating={report.starRating} />

            <p
              data-testid="critic-quote"
              className="mt-1 max-w-2xl font-silk text-sm sm:text-base italic leading-relaxed text-pure-white/95"
            >
              &ldquo;{report.criticQuote}&rdquo;
            </p>
          </div>
        </section>

        {/* Side-by-Side Highlight Cards: Winner Crown Card & Best Story Line Award */}
        <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {/* Winner Crown Card */}
          <div
            data-testid="winner-crown-card"
            className="pixel-frame-cyan flex flex-col justify-between bg-midnight-navy/95 p-5"
          >
            <div>
              <div className="mb-3 flex items-center gap-2 font-pixel text-xs uppercase text-warning-amber">
                <PixelCrownIcon className="h-4 w-4" />
                <span>WINNER CROWN</span>
              </div>

              {report.winner ? (
                <div className="flex items-center gap-4">
                  <AvatarDisplay
                    avatarType={report.winner.avatarType}
                    avatarValue={report.winner.avatarValue}
                    alt={`${report.winner.name} avatar`}
                    sizeClass="w-16 h-16 shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="truncate font-pixel text-sm sm:text-base uppercase text-pure-white">
                      {report.winner.name}
                    </p>
                    <p className="mt-1 font-pixel text-xs text-electric-cyan">
                      {report.winner.points} PTS
                    </p>
                  </div>
                </div>
              ) : (
                <p className="font-silk text-sm text-muted-star">No players recorded.</p>
              )}
            </div>

            {report.wasTieBreaker && report.tieBreakerReason && (
              <p
                data-testid="tie-breaker-note"
                className="mt-4 border border-warning-amber/60 bg-warning-amber/10 px-3 py-2 font-silk text-xs text-warning-amber"
              >
                {report.tieBreakerReason}
              </p>
            )}
          </div>

          {/* Best Story Line Award Card */}
          <div
            data-testid="best-line-card"
            className="pixel-frame flex flex-col justify-between bg-midnight-navy/90 p-5"
          >
            <div>
              <div className="mb-3 flex items-center gap-2 font-pixel text-xs uppercase text-electric-cyan">
                <PixelStarIcon className="h-3.5 w-3.5" />
                <span>BEST STORY LINE AWARD</span>
              </div>

              {report.bestLine ? (
                <>
                  <blockquote className="border-l-2 border-electric-cyan pl-3 font-silk text-sm sm:text-base leading-relaxed text-pure-white">
                    &ldquo;{report.bestLine.commit.sentence}&rdquo;
                  </blockquote>
                  <div className="mt-4 flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <AvatarDisplay
                        avatarType={report.bestLine.commit.avatarType}
                        avatarValue={report.bestLine.commit.avatarValue}
                        alt={`${report.bestLine.commit.playerName} avatar`}
                        sizeClass="w-8 h-8 shrink-0"
                      />
                      <span className="truncate font-silk text-xs sm:text-sm font-bold text-sky-glow">
                        {report.bestLine.commit.playerName}
                      </span>
                    </div>
                    <span className="border border-electric-cyan/60 bg-space-black/80 px-2 py-0.5 font-pixel text-[0.55rem] text-electric-cyan">
                      LINE SCORE {report.bestLine.sentenceScore}
                    </span>
                  </div>
                </>
              ) : (
                <p className="font-silk text-sm text-muted-star">
                  No lines submitted this match.
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Action Buttons: COPY FULL STORY & PLAY AGAIN */}
        <section className="flex flex-col items-center justify-center gap-3 sm:flex-row">
          <PixelButton
            variant="secondary"
            onClick={handleCopyFullStory}
            className="inline-flex w-full items-center justify-center gap-2 px-5 py-3.5 sm:w-auto"
          >
            <PixelCopyIcon className="h-4 w-4" />
            <span>{copyStatus === 'copied' ? 'COPIED!' : 'COPY FULL STORY'}</span>
          </PixelButton>

          <PixelButton
            variant="primary"
            onClick={handlePlayAgain}
            className="w-full px-6 py-3.5 sm:w-auto"
          >
            PLAY AGAIN
          </PixelButton>
        </section>

        {copyStatus === 'error' && (
          <p
            data-testid="copy-error-note"
            role="status"
            className="text-center font-silk text-xs text-warning-amber"
          >
            Clipboard unavailable — select and copy the full story transcript below.
          </p>
        )}

        {/* Compact Pixel Leaderboard */}
        <section className="pixel-frame bg-midnight-navy/90 p-5">
          <h2 className="mb-4 font-pixel text-xs uppercase text-electric-cyan">
            FINAL STANDINGS
          </h2>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {report.rankedPlayers.map((player, index) => (
              <div
                key={player.id}
                data-testid={`leaderboard-row-${player.id}`}
                className={`flex items-center justify-between gap-3 border-2 p-3 ${
                  index === 0
                    ? 'border-warning-amber bg-warning-amber/10'
                    : 'border-slate-pillar bg-space-black/80'
                }`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="font-pixel text-xs text-warning-amber">#{index + 1}</span>
                  <AvatarDisplay
                    avatarType={player.avatarType}
                    avatarValue={player.avatarValue}
                    alt={`${player.name} avatar`}
                    sizeClass="w-10 h-10 shrink-0"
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

        {/* Full Story Transcript */}
        <section className="pixel-frame bg-midnight-navy/85 p-5 space-y-3">
          <h2 className="font-pixel text-xs uppercase text-sky-glow">FULL STORY TRANSCRIPT</h2>
          {opener && (
            <p className="font-silk text-base text-electric-cyan">{opener.text}</p>
          )}
          {validCommits.length > 0 ? (
            validCommits.map((c) => (
              <p key={c.id} className="font-silk text-sm sm:text-base text-pure-white">
                <span className="font-bold text-sky-glow">{c.playerName}:</span> {c.sentence}
              </p>
            ))
          ) : (
            <p className="font-silk text-sm text-muted-star">
              No lines submitted this match.
            </p>
          )}
        </section>
      </main>
    </div>
  );
};
