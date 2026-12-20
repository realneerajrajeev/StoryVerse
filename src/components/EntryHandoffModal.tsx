import React from 'react';
import { useNavigationStore } from '../store/useNavigationStore';
import type { GameMode } from '../types/game';
import { PixelButton } from './PixelButton';
import { PixelModal } from './PixelModal';
import { PixelStarIcon } from './PixelIcons';

const MODE_LABELS: Record<GameMode, { title: string; subtitle: string }> = {
  '1v1-cpu': {
    title: '1V1 VS CPU',
    subtitle: 'Solo vocabulary duel against the local rule-based CPU opponent.',
  },
  'group-party': {
    title: 'GROUP PARTY',
    subtitle: 'Create a new room or join up to 25 players with a 6-digit party code.',
  },
  'join-party': {
    title: 'JOIN PARTY',
    subtitle: 'Ready to enter an existing StoryVerse lobby with your party code.',
  },
};

export const EntryHandoffModal: React.FC = () => {
  const { entryModal, closeEntryModal } = useNavigationStore();
  const modeInfo = entryModal.mode ? MODE_LABELS[entryModal.mode] : null;

  return (
    <PixelModal
      isOpen={entryModal.isOpen}
      onClose={closeEntryModal}
      title={modeInfo ? modeInfo.title : 'ENTER STORYVERSE'}
    >
      <div className="space-y-4">
        <p className="font-silk text-sm sm:text-base leading-relaxed text-pure-white">
          {modeInfo?.subtitle}
        </p>

        {entryModal.prefilledCode && (
          <div className="pixel-frame bg-space-black/80 px-4 py-3 text-center">
            <div className="font-pixel text-[0.6rem] uppercase tracking-widest text-muted-star">
              PRE-FILLED PARTY CODE
            </div>
            <div
              data-testid="modal-prefilled-code"
              className="mt-1 font-silk text-xl sm:text-2xl font-bold tracking-[0.2em] text-electric-cyan"
            >
              {entryModal.prefilledCode}
            </div>
          </div>
        )}

        <div className="flex items-start gap-2.5 border-2 border-slate-pillar bg-space-black/60 p-3 text-xs sm:text-sm text-muted-star">
          <PixelStarIcon className="mt-0.5 h-3.5 w-3.5 text-electric-cyan" />
          <p className="font-silk leading-snug">
            Profile &amp; Party Setup (Epic 2) connects directly into this floating cosmic modal.
          </p>
        </div>

        <div className="pt-1">
          <PixelButton
            variant="primary"
            className="w-full"
            onClick={closeEntryModal}
          >
            BACK TO LANDING
          </PixelButton>
        </div>
      </div>
    </PixelModal>
  );
};
