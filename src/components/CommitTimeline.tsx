import React from 'react';
import { motion } from 'framer-motion';
import type { StoryCommit } from '../types/game';
import { AvatarDisplay } from './AvatarDisplay';

export interface CommitTimelineProps {
  commits: StoryCommit[];
}

const steppedEase = (t: number) => Math.floor(t * 6) / 6;

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function renderSentenceWithHighlight(sentence: string, wordToHighlight: string | null): React.ReactNode {
  if (!wordToHighlight) return sentence;
  const normalizedTarget = wordToHighlight.trim().replace(/\s+/g, ' ').toLowerCase();
  const phrasePattern = wordToHighlight
    .trim()
    .split(/\s+/)
    .map(escapeRegExp)
    .join('\\s+');
  const regex = new RegExp(`(\\b${phrasePattern}\\b)`, 'gi');
  const parts = sentence.split(regex);
  return parts.map((part, idx) => {
    if (part.trim().replace(/\s+/g, ' ').toLowerCase() === normalizedTarget) {
      return (
        <mark
          key={idx}
          className="bg-electric-cyan/20 px-1 font-bold text-electric-cyan"
        >
          {part}
        </mark>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function pointsBadgeClasses(points: StoryCommit['pointsDelta']): string {
  if (points >= 5) {
    return 'border-success-mint bg-success-mint/15 text-success-mint';
  }
  if (points > 0) {
    return 'border-warning-amber bg-warning-amber/15 text-warning-amber';
  }
  return 'border-slate-pillar bg-midnight-navy text-muted-star';
}

function formatPoints(points: StoryCommit['pointsDelta']): string {
  if (points > 0) return `+${points} PTS`;
  return `${points} PTS`;
}

export const CommitTimeline: React.FC<CommitTimelineProps> = ({ commits }) => {
  if (commits.length === 0) {
    return (
      <div className="pixel-frame bg-midnight-navy/75 p-6 text-center font-silk text-sm text-muted-star">
        Waiting for the first story commit...
      </div>
    );
  }

  return (
    <div
      aria-label="Story commit timeline"
      className="relative pl-6 sm:pl-8"
    >
      {/* Straight glowing vertical cyan Git-commit line with animated energy flow */}
      <div
        aria-hidden="true"
        className="animate-timeline-flow absolute bottom-2 left-2.5 top-2 w-1 bg-electric-cyan shadow-[0_0_14px_rgba(56,189,248,0.75)] sm:left-3.5"
      />

      <ol className="space-y-4">
        {commits.map((commit) => (
          <motion.li
            key={commit.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, ease: steppedEase }}
            className="relative"
          >
            {/* Commit Node (●) */}
            <span
              aria-hidden="true"
              className="absolute -left-[1.35rem] top-5 h-3.5 w-3.5 border-2 border-space-black bg-electric-cyan shadow-[0_0_10px_rgba(56,189,248,0.85)] sm:-left-[1.85rem]"
            />

            <div className="pixel-frame grid grid-cols-1 items-center gap-3 bg-midnight-navy/90 p-4 sm:grid-cols-[auto_1fr_auto] sm:gap-4">
              {/* Left: Player Avatar + Name */}
              <div className="flex items-center gap-2.5 sm:min-w-[140px]">
                <AvatarDisplay
                  avatarType={commit.avatarType}
                  avatarValue={commit.avatarValue}
                  alt={`${commit.playerName} avatar`}
                  sizeClass="w-10 h-10"
                />
                <div className="min-w-0">
                  <div className="truncate font-silk text-sm font-bold text-pure-white">
                    {commit.playerName}
                  </div>
                  <div className="font-pixel text-[0.5rem] uppercase text-muted-star">
                    R{commit.round} &bull; T{commit.turnNumber}
                  </div>
                </div>
              </div>

              {/* Center: Story Sentence */}
              <div className="min-w-0 break-words font-silk text-base leading-relaxed text-pure-white">
                {commit.timedOut ? (
                  <span className="italic text-muted-star">
                    Turn timed out &mdash; no sentence submitted.
                  </span>
                ) : (
                  renderSentenceWithHighlight(
                    commit.sentence,
                    commit.wordUsed && commit.assignedWord ? commit.assignedWord.word : null,
                  )
                )}
              </div>

              {/* Right: Points Badge + Speed Multiplier */}
              <div className="flex items-center justify-end gap-1.5">
                {commit.speedMultiplier && commit.speedMultiplier > 1 && commit.pointsDelta > 0 && (
                  <span
                    data-testid="speed-multiplier-badge"
                    className="shrink-0 border border-electric-cyan bg-electric-cyan/15 px-1.5 py-1 font-pixel text-[0.5rem] uppercase text-electric-cyan"
                  >
                    {commit.speedMultiplier}x
                  </span>
                )}
                <span
                  data-testid={`commit-points-${commit.id}`}
                  className={`shrink-0 border-2 px-2.5 py-1 font-pixel text-[0.6rem] uppercase ${pointsBadgeClasses(commit.pointsDelta)}`}
                >
                  {formatPoints(commit.pointsDelta)}
                </span>
              </div>
            </div>
          </motion.li>
        ))}
      </ol>
    </div>
  );
};
