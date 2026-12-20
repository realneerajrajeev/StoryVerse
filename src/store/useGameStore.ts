import { create } from 'zustand';
import { dealStarterOptions, resolveVoteWinner } from '../engine/starterEngine';
import { VOTE_DURATION_SECONDS } from '../services/realtime';
import type { StarterSentence, VoteState } from '../types/game';

export interface GameStore {
  mode: '1v1-cpu' | 'group-party';
  openingSentence: StarterSentence | null;
  soloVoteState: VoteState | null;
  startSoloVote: () => void;
  castSoloVote: (playerId: string, starterId: string) => void;
  resolveSoloVote: () => void;
  setGroupOpeningSentence: (sentence: StarterSentence) => void;
  resetGame: () => void;
}

export const useGameStore = create<GameStore>((set, get) => ({
  mode: 'group-party',
  openingSentence: null,
  soloVoteState: null,

  startSoloVote: () =>
    set({
      mode: '1v1-cpu',
      openingSentence: null,
      soloVoteState: {
        options: dealStarterOptions(4),
        votesByPlayer: {},
        startedAt: Date.now(),
        durationSeconds: VOTE_DURATION_SECONDS,
        winningStarterId: null,
        wasTie: false,
        isResolved: false,
      },
    }),

  castSoloVote: (playerId, starterId) => {
    const current = get().soloVoteState;
    if (!current || current.isResolved) return;
    if (!current.options.some((o) => o.id === starterId)) return;
    set({
      soloVoteState: {
        ...current,
        votesByPlayer: {
          ...current.votesByPlayer,
          [playerId]: starterId,
        },
      },
    });
  },

  resolveSoloVote: () => {
    const current = get().soloVoteState;
    if (!current || current.isResolved) return;
    const { winner, wasTie } = resolveVoteWinner(current.options, current.votesByPlayer);
    set({
      openingSentence: winner,
      soloVoteState: {
        ...current,
        winningStarterId: winner.id,
        wasTie,
        isResolved: true,
      },
    });
  },

  setGroupOpeningSentence: (sentence) =>
    set({
      mode: 'group-party',
      openingSentence: sentence,
    }),

  resetGame: () =>
    set({
      mode: 'group-party',
      openingSentence: null,
      soloVoteState: null,
    }),
}));
