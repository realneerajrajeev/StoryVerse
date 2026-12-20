import { create } from 'zustand';
import { dealStarterOptions, resolveVoteWinner } from '../engine/starterEngine';
import { createInitialGameplayState } from '../engine/turnEngine';
import { VOTE_DURATION_SECONDS } from '../services/realtime';
import type {
  GameplayState,
  PartySettings,
  Player,
  StarterSentence,
  VoteState,
} from '../types/game';
import { DEFAULT_PARTY_SETTINGS } from './useLobbyStore';

export interface GameStore {
  mode: '1v1-cpu' | 'group-party';
  openingSentence: StarterSentence | null;
  soloVoteState: VoteState | null;
  soloPlayers: Player[];
  soloSettings: PartySettings;
  soloGameplay: GameplayState | null;
  startSoloVote: (soloPlayer?: Player) => void;
  castSoloVote: (playerId: string, starterId: string) => void;
  resolveSoloVote: () => void;
  setSoloGameplay: (gameplay: GameplayState, players: Player[]) => void;
  setGroupOpeningSentence: (sentence: StarterSentence) => void;
  resetGame: () => void;
}

export const useGameStore = create<GameStore>((set, get) => ({
  mode: 'group-party',
  openingSentence: null,
  soloVoteState: null,
  soloPlayers: [],
  soloSettings: { ...DEFAULT_PARTY_SETTINGS },
  soloGameplay: null,

  startSoloVote: (soloPlayer) => {
    const players: Player[] = soloPlayer
      ? [{ ...soloPlayer, isHost: true, points: 0 }]
      : [
          {
            id: 'solo-player',
            name: 'Solo Player',
            avatarType: 'preset',
            avatarValue: 'astronaut',
            isHost: true,
            isReady: true,
            points: 0,
          },
        ];

    set({
      mode: '1v1-cpu',
      openingSentence: null,
      soloPlayers: players,
      soloGameplay: null,
      soloVoteState: {
        options: dealStarterOptions(4),
        votesByPlayer: {},
        startedAt: Date.now(),
        durationSeconds: VOTE_DURATION_SECONDS,
        winningStarterId: null,
        wasTie: false,
        isResolved: false,
      },
    });
  },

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
    const { soloPlayers, soloSettings } = get();
    set({
      openingSentence: winner,
      soloVoteState: {
        ...current,
        winningStarterId: winner.id,
        wasTie,
        isResolved: true,
      },
      soloGameplay: createInitialGameplayState(soloPlayers, soloSettings),
    });
  },

  setSoloGameplay: (gameplay, players) =>
    set({
      soloGameplay: gameplay,
      soloPlayers: players,
    }),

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
      soloPlayers: [],
      soloGameplay: null,
    }),
}));
