import React from 'react';
import type { GameTab } from '../types/game';
import { PixelButton } from './PixelButton';
import { PixelPadlockIcon, PixelStarIcon } from './PixelIcons';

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
    <header className="relative z-20 w-full border-b-2 border-slate-pillar/80 bg-space-black/80 backdrop-blur-[2px]">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        {/* Left: STORYVERSE Brand */}
        <a
          href="#top"
          className="flex items-center gap-2 font-pixel text-xs sm:text-sm uppercase tracking-wider text-pure-white focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-glow"
        >
          <PixelStarIcon className="h-4 w-4 text-electric-cyan" />
          <span>STORYVERSE</span>
        </a>

        {/* Right on mobile, right on desktop: PLAY NOW CTA */}
        <div className="order-2 md:order-3">
          <PixelButton
            variant="primary"
            onClick={onPlayNow}
            className="px-3 py-2 text-[0.65rem] sm:px-4 sm:py-2.5 sm:text-[0.75rem]"
          >
            PLAY NOW
          </PixelButton>
        </div>

        {/* Center: Game Selection Tabs */}
        <nav
          aria-label="Game selection"
          className="order-3 flex w-full items-center justify-center gap-2 border-t-2 border-slate-pillar/60 pt-2.5 md:order-2 md:w-auto md:border-t-0 md:pt-0"
        >
          {GAME_TABS.map((tab) => {
            if (tab.status === 'active') {
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-current="page"
                  className="relative flex items-center gap-1.5 border-b-2 border-sky-glow bg-midnight-navy/90 px-3 py-2 font-pixel text-[0.6rem] sm:text-[0.7rem] uppercase tracking-wide text-electric-cyan shadow-[0_0_12px_rgba(56,189,248,0.3)] focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-glow"
                >
                  <span>{tab.label}</span>
                </button>
              );
            }

            return (
              <button
                key={tab.id}
                type="button"
                aria-disabled="true"
                onClick={() => onLockedTabClick(tab.lockedMessage ?? 'Coming in Phase 2!')}
                className="flex items-center gap-1.5 border-2 border-slate-pillar bg-midnight-navy/40 px-2.5 py-1.5 font-pixel text-[0.58rem] sm:text-[0.68rem] uppercase tracking-wide text-muted-star opacity-75 transition-opacity hover:opacity-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-glow"
              >
                <PixelPadlockIcon className="h-3 w-3 text-muted-star" />
                <span>{tab.label}</span>
                {tab.badge && (
                  <span className="border border-slate-pillar bg-space-black px-1.5 py-0.5 font-pixel text-[0.5rem] text-muted-star">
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
