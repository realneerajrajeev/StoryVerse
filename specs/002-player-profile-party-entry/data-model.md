# Data Model: Player Profile & Party Entry

**Feature**: `002-player-profile-party-entry`  
**Date**: 2026-12-20

## Shared TypeScript Interfaces (`src/types/game.ts`)

Extends `src/types/game.ts` with the constitution-prescribed core interfaces for players, party
settings, and lobby state.

### 1. `PresetAvatarId`

```ts
export type PresetAvatarId = 'astronaut' | 'wizard' | 'robot' | 'explorer' | 'cat';
```

### 2. `Player`

| Field | Type | Constraints / Rules |
|-------|------|---------------------|
| `id` | `string` | Unique client-generated session ID (non-empty) |
| `name` | `string` | Trimmed, min `1` char, max `16` chars (`1 <= name.trim().length <= 16`) |
| `avatarType` | `'preset' \| 'uploaded'` | Default `'preset'` |
| `avatarValue` | `string` | `PresetAvatarId` (default `'astronaut'`) when `'preset'`, or square cropped data URL when `'uploaded'` |
| `isHost` | `boolean` | `true` for party creator, `false` for joiners |
| `isReady` | `boolean` | Default `false` upon entering lobby |
| `points` | `number` | Default `0` |

### 3. `PartySettings`

| Field | Type | Constraints / Rules |
|-------|------|---------------------|
| `turnTimer` | `15 \| 30 \| 45 \| 60` | Default `30` (seconds) |
| `randomWordEnabled` | `boolean` | Default `true` (`ON`) |
| `wordSpawnChance` | `25 \| 50 \| 100` | Default `100` (`100%`; ignored/disabled when `randomWordEnabled` is `false`) |

### 4. `LobbyStatus` & `PartyLobby`

```ts
export type LobbyStatus = 'waiting' | 'in-progress' | 'finished';

export interface PartyLobby {
  code: string; // Exactly 6 numeric digits: /^\d{6}$/
  hostId: string;
  players: Player[]; // Ordered list, max 25 players
  status: LobbyStatus;
  settings: PartySettings;
  createdAt: number;
}
```

### 5. `JoinPartyErrorCode` & `JoinPartyResult`

```ts
export type JoinPartyErrorCode =
  | 'INVALID_CODE'
  | 'NOT_FOUND'
  | 'GAME_STARTED'
  | 'LOBBY_FULL';

export type JoinPartyResult =
  | { ok: true; lobby: PartyLobby }
  | { ok: false; code: JoinPartyErrorCode; message: string };
```

### 6. `AppScreen`

```ts
export type AppScreen = 'landing' | 'lobby' | 'solo-1v1';
```

## Validation Rules

1. **Player Name**:
   - Trim leading/trailing whitespace before validation.
   - Must satisfy `1 <= trimmed.length <= 16`.
   - Input enforces max length `16` and shows character count `X / 16`.
2. **Avatar Upload**:
   - Allowed MIME types: `image/png`, `image/jpeg`, `image/webp`, `image/gif`.
   - Maximum file size: `5 MB` (`5 * 1024 * 1024` bytes).
   - Auto center-cropped and scaled to `128x128` square data URL.
   - Invalid files show inline error and preserve existing avatar selection.
3. **Party Code**:
   - Generated codes are 6-digit numeric strings (`000000`–`999999`) checked for uniqueness against
     active rooms.
   - Join code input strips all non-digit characters via `sanitizePartyCode` without HTML
     `maxLength={6}` truncation so pasted formatted codes like `849-201` normalize cleanly to
     `849201`.
4. **Join Guards**:
   - `code.length !== 6` → `INVALID_CODE` (`"Enter a valid 6-digit numeric party code."`)
   - Room does not exist → `NOT_FOUND` (`"Party code not found. Check the 6-digit code and try again."`)
   - `lobby.status !== 'waiting'` → `GAME_STARTED` (`"This party's game has already started."`)
   - `lobby.players.length >= 25` → `LOBBY_FULL` (`"This lobby is full (25 / 25 players)."`)
