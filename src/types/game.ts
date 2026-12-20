export type GameTabId = 'complete-the-story' | 'hangman';

export interface GameTab {
  id: GameTabId;
  label: string;
  status: 'active' | 'locked';
  badge?: string;
  lockedMessage?: string;
}

export type GameMode = '1v1-cpu' | 'group-party' | 'join-party';

export type AppScreen = 'landing' | 'lobby' | 'solo-1v1' | 'voting' | 'gameplay' | 'results';

export interface EntryModalState {
  isOpen: boolean;
  mode: GameMode | null;
  prefilledCode: string;
}

export interface QuickJoinFormState {
  code: string;
  error: string | null;
}

export interface ToastNotice {
  message: string;
  visible: boolean;
}

export type PresetAvatarId = 'astronaut' | 'wizard' | 'robot' | 'explorer' | 'cat';

export interface Player {
  id: string;
  name: string;
  avatarType: 'preset' | 'uploaded';
  avatarValue: string;
  isHost: boolean;
  isReady: boolean;
  points: number;
}

export interface PartySettings {
  turnTimer: 30 | 45 | 60 | 0;
  randomWordEnabled: boolean;
  wordSpawnChance: 25 | 50 | 100;
  allowPlayerTurns?: boolean;
}

export type LobbyStatus = 'waiting' | 'in-progress' | 'finished';

export interface StarterSentence {
  id: string;
  text: string;
  genre: string;
}

export interface VoteState {
  options: StarterSentence[];
  votesByPlayer: Record<string, string>;
  startedAt: number;
  durationSeconds: number;
  winningStarterId: string | null;
  wasTie: boolean;
  isResolved: boolean;
}

export interface VocabularyWord {
  id: string;
  word: string;
  difficulty: 'easy' | 'medium' | 'hard';
  definition: string;
}

export type WordDecision = 'accepted' | 'skipped' | 'none';

export interface StoryCommit {
  id: string;
  round: number;
  turnNumber: number;
  playerId: string;
  playerName: string;
  avatarType: 'preset' | 'uploaded';
  avatarValue: string;
  sentence: string;
  assignedWord: VocabularyWord | null;
  wordDecision: WordDecision;
  wordUsed: boolean;
  pointsDelta: number;
  speedMultiplier?: number;
  timedOut: boolean;
  createdAt: number;
}

export type GameplayPhase = 'word-decision' | 'active-turn' | 'round-end' | 'finished';

export interface GameplayState {
  round: number;
  turnOrder: string[];
  currentTurnIndex: number;
  phase: GameplayPhase;
  rolledWord: VocabularyWord | null;
  wordDecision: WordDecision | null;
  turnStartedAt: number | null;
  commits: StoryCommit[];
  usedWordIds: string[];
}

export interface PartyLobby {
  code: string;
  hostId: string;
  players: Player[];
  status: LobbyStatus;
  settings: PartySettings;
  createdAt: number;
  voteState?: VoteState;
  openingSentence?: StarterSentence;
  gameplay?: GameplayState;
}

export type JoinPartyErrorCode =
  | 'INVALID_CODE'
  | 'NOT_FOUND'
  | 'GAME_STARTED'
  | 'LOBBY_FULL'
  | 'DUPLICATE_NAME';

export type JoinPartyResult =
  | { ok: true; lobby: PartyLobby }
  | { ok: false; code: JoinPartyErrorCode; message: string };

export interface StartGateStatus {
  readyCount: number;
  totalPlayers: number;
  canStart: boolean;
  blockReason: string | null;
}

export type StartGameResult =
  | { ok: true; lobby: PartyLobby }
  | { ok: false; reason: string };

export interface CriticMetrics {
  vocabularyRichness: number;
  randomWordUsagePct: number;
  sentencePacing: number;
  expressiveness: number;
}

export interface BestLineAward {
  commit: StoryCommit;
  sentenceScore: number;
}

export interface CriticReport {
  criticsScore: number;
  starRating: number;
  criticQuote: string;
  bestLine: BestLineAward | null;
  winner: Player | null;
  wasTieBreaker: boolean;
  tieBreakerReason: string | null;
  rankedPlayers: Player[];
  metrics: CriticMetrics;
}
