# UI, Store & Service Contracts: Lobby & Party Settings

**Feature**: `003-lobby-party-settings`  
**Date**: 2026-12-20

## 1. Realtime Service Extensions (`src/services/realtime.ts`)

Adds two methods to `RoomService`:

```ts
toggleReady: (code: string, playerId: string) => Promise<PartyLobby | null>;
startGame: (code: string, hostId: string) => Promise<StartGameResult>;
```

- `toggleReady(code, playerId)`: Flips `isReady` for `playerId` when `lobby.status === 'waiting'`,
  persists/broadcasts updated `PartyLobby`, and returns it.
- `startGame(code, hostId)`: Validates `lobby.hostId === hostId`, `lobby.status === 'waiting'`,
  `lobby.players.length >= 2`, and `lobby.players.every((p) => p.isReady)`. Sets
  `lobby.status = 'in-progress'`, broadcasts updated `PartyLobby`, and returns `{ ok: true, lobby }`.

## 2. Lobby Store Extensions (`src/store/useLobbyStore.ts`)

Adds:

```ts
toggleReady: (playerId: string) => Promise<void>;
startGame: (hostId: string) => Promise<StartGameResult>;
```

Exports pure helper:

```ts
export function evaluateStartGate(lobby: PartyLobby | null): StartGateStatus;
```

## 3. UI Contracts

### `LobbyScreen` (`src/pages/LobbyScreen.tsx`)
- **Ready Summary**: Displays `{readyCount} / {totalPlayers} READY` pill/counter in the roster header.
- **Player Cards**: Each card displays `AvatarDisplay`, player name, `HOST` badge (if `player.isHost`),
  and `READY` (`border-success-mint text-success-mint`) or `WAITING...` (`border-slate-pillar text-muted-star`).
- **Action Bar** (bottom of roster panel):
  - Every connected player sees `READY UP` (when `!currentPlayer.isReady`) or `UNREADY` (when `currentPlayer.isReady`).
  - Host additionally sees `START GAME` primary `PixelButton`, `disabled={!startGate.canStart}`,
    plus inline hint (`startGate.blockReason`) when disabled.
  - Non-host players do NOT see `START GAME`; instead they see a status banner
    (`"WAITING FOR HOST TO START..."` when ready, or `"CLICK READY UP WHEN SET"` when waiting).
- **Auto-Transition**: When `lobby.status === 'in-progress'`, calls `setActiveScreen('voting')`.

### `VotingScreen` (`src/pages/VotingScreen.tsx`)
- Cosmic 16-Bit staging shell for Epic 4 displaying the `00:05` voting banner header, synchronized
  party code, active `PartySettings` summary (`30s` / Random Words ON/OFF / Spawn Chance), player
  count, and `< BACK TO LANDING` button (which calls `leaveLobby` and returns to `'landing'`).
