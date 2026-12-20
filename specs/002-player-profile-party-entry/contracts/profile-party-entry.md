# UI, Store & Service Contracts: Player Profile & Party Entry

**Feature**: `002-player-profile-party-entry`  
**Date**: 2026-12-20

## 1. Player Store Contract (`src/store/usePlayerStore.ts`)

```ts
export interface PlayerStore {
  id: string;
  name: string;
  avatarType: 'preset' | 'uploaded';
  presetAvatarId: PresetAvatarId;
  uploadedAvatarDataUrl: string | null;
  setName: (name: string) => void;
  selectPresetAvatar: (presetId: PresetAvatarId) => void;
  setUploadedAvatar: (dataUrl: string) => void;
  clearUploadedAvatar: () => void;
  toPlayer: (isHost: boolean) => Player;
}
```

- Persists `{ name, presetAvatarId }` to `localStorage` (`storyverse:profile`); never writes
  `uploadedAvatarDataUrl` to `localStorage`.

## 2. Lobby Store Contract (`src/store/useLobbyStore.ts`)

```ts
export interface LobbyStore {
  lobby: PartyLobby | null;
  isLoading: boolean;
  error: string | null;
  createParty: (hostPlayer: Player) => Promise<PartyLobby>;
  joinParty: (code: string, player: Player) => Promise<JoinPartyResult>;
  updateSettings: (partial: Partial<PartySettings>) => Promise<void>;
  leaveLobby: (playerId: string) => Promise<void>;
  clearError: () => void;
}
```

- `createParty` initializes default `PartySettings` (`{ turnTimer: 30, randomWordEnabled: true, wordSpawnChance: 100 }`), generates a unique 6-digit code, sets `hostPlayer.isHost = true`, subscribes to live room updates, and stores the lobby.
- `joinParty` validates 6-digit format, room existence, `status === 'waiting'`, and `players.length < 25`, sets `player.isHost = false`, and subscribes to live room updates.
- `updateSettings` only executes when the current player is the host (`hostId === currentPlayerId`).

## 3. Realtime Service Contract (`src/services/realtime.ts`)

```ts
export interface RoomService {
  readonly mode: 'supabase' | 'local';
  createRoom: (host: Player, settings: PartySettings) => Promise<PartyLobby>;
  joinRoom: (code: string, player: Player) => Promise<JoinPartyResult>;
  updateSettings: (code: string, hostId: string, settings: PartySettings) => Promise<PartyLobby | null>;
  leaveRoom: (code: string, playerId: string) => Promise<void>;
  subscribe: (code: string, onUpdate: (lobby: PartyLobby) => void) => () => void;
}
```

- Automatically uses Supabase Realtime (`Broadcast` + `Presence`) when `VITE_SUPABASE_URL` and
  `VITE_SUPABASE_ANON_KEY` are configured; otherwise uses `localStorage` + `BroadcastChannel`
  multi-tab synchronization with identical semantics and zero external calls.

## 4. Screen & Component Contracts

### `ProfilePartyModal` (`src/components/ProfilePartyModal.tsx`)
- Replaces `EntryHandoffModal` inside `LandingScreen.tsx`.
- When opened with `mode === '1v1-cpu'`: hides Create/Join tabs, shows avatar preview + 5 pixel
  avatars + `UPLOAD PHOTO` + mandatory `Player Name` (`X / 16`) + `START 1V1` button.
- When opened with `mode === 'group-party'` or `'join-party'`: shows `CREATE PARTY` | `JOIN PARTY`
  toggle tabs (`CREATE PARTY` active for `'group-party'`, `JOIN PARTY` active with pre-filled code
  for `'join-party'`), avatar picker + upload, mandatory `Player Name` (`X / 16`), 6-digit code input
  (when `JOIN PARTY` is active), inline error alerts, and full-width `ENTER LOBBY` button.

### `LobbyScreen` (`src/pages/LobbyScreen.tsx`)
- Top Bar: `< BACK` button | `PARTY CODE: XXX-XXX` with one-click copy button (`COPIED!` feedback
  cleared on unmount) | `X / 25 PLAYERS`.
- 2-Column Layout (`65% / 35%` on `lg:`, stacked on mobile):
  - Left: Player roster grid with `AvatarDisplay`, player name, `HOST` badge on host card, and
    `WAITING...` / `READY` status pill.
  - Right: `PARTY SETTINGS` panel (`Turn Timer`: `15s`/`30s`/`45s`/`60s`, `Random Word Generator`:
    `ON`/`OFF`, `Word Spawn Chance`: `25%`/`50%`/`100%`). Controls are enabled for host and
    disabled/locked with a `HOST ONLY` / `VIEW-ONLY` indicator for non-host players.

### `SoloEntryScreen` (`src/pages/SoloEntryScreen.tsx`)
- Clean cosmic pixel-art 1v1 staging screen displaying the player's avatar + name vs CPU opponent,
  confirming profile handoff from `1v1 VS CPU`, with a `< BACK` button to return to `LandingScreen`.
