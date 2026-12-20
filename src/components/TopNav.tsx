import React from 'react';
import type { GameTab } from '../types/game';
import { PixelButton } from './PixelButton';
import { PixelPadlockIcon, PixelStarIcon } from './PixelIcons';
import { ThemeToggle } from './ThemeToggle';

export interface TopNavProps {
  onLockedTabClick: (message: string) => void;
  onPlayNow: () => void;
}

export const GAME_TABS: GameTab[] = [
  {
    id: 'complete-the-story',
    label: 'Complete the Story',
    status: 'active',
  },
  {
    id: 'hangman',
    label: 'Hangman',
    status: 'locked',
    badge: 'PHASE 2',
    lockedMessage: 'Coming in Phase 2!',
  },
];

export const TopNav: React.FC<TopNavProps> = ({ onLockedTabClick, onPlayNow }) => {
  return (
    <header className="relative z-20 w-full bg-gradient-to-b from-space-black/90 via-space-black/55 to-transparent">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6 lg:px-8">
        {/* Left: ST[✦]RYVERSE Brand matching reference screenshot */}
        <a
          href="#top"
          className="group flex items-center gap-0.5 font-pixel text-xs sm:text-sm uppercase tracking-[0.14em] text-pure-white focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-glow"
        >
          <span className="sr-only">STORYVERSE</span>
          <span aria-hidden="true" className="inline-flex items-center gap-0.5">
            <span>ST</span>
            <span className="mx-0.5 inline-flex h-5 w-5 items-center justify-center border-2 border-electric-cyan bg-midnight-navy/90 shadow-[0_0_12px_rgba(56,189,248,0.55)] transition-transform group-hover:scale-110">
              <PixelStarIcon className="h-3 w-3 text-sky-glow" />
            </span>
            <span>RYVERSE</span>
          </span>
        </a>

        {/* Right: Theme Toggle + PLAY NOW CTA */}
        <div className="order-2 flex items-center gap-2 md:order-3">
          <ThemeToggle />
          <PixelButton
            variant="primary"
            onClick={onPlayNow}
            className="min-h-[38px] px-3 py-2 text-[0.6rem] sm:px-5 sm:py-2.5 sm:text-[0.72rem]"
          >
            PLAY NOW
          </PixelButton>
        </div>

        {/* Center: Game Selection Tabs */}
        <nav
          aria-label="Game selection"
          className="order-3 flex w-full items-center justify-center gap-5 pt-2 md:order-2 md:w-auto md:pt-0"
        >
          {GAME_TABS.map((tab) => {
            if (tab.status === 'active') {
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-current="page"
                  className="relative pb-1.5 font-pixel text-[0.6rem] sm:text-[0.72rem] uppercase tracking-[0.1em] text-sky-glow transition-colors hover:text-pure-white focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-glow"
                >
                  <span>{tab.label}</span>
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-0 right-0 h-[3px] bg-electric-cyan shadow-[0_0_12px_rgba(56,189,248,0.9)]"
                  />
                </button>
              );
            }

            return (
              <button
                key={tab.id}
                type="button"
                aria-disabled="true"
                onClick={() => onLockedTabClick(tab.lockedMessage ?? 'Coming in Phase 2!')}
                className="flex items-center gap-1.5 pb-1.5 font-pixel text-[0.58rem] sm:text-[0.68rem] uppercase tracking-[0.08em] text-muted-star/80 transition-all hover:text-pure-white/90 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-glow"
              >
                <PixelPadlockIcon className="h-3 w-3 text-muted-star" />
                <span>{tab.label}</span>
                {tab.badge && (
                  <span className="border border-slate-pillar bg-midnight-navy/70 px-1.5 py-0.5 font-pixel text-[0.48rem] text-muted-star">
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
