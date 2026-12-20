# Data Model: Lobby & Party Settings

**Feature**: `003-lobby-party-settings`  
**Date**: 2026-12-20

## TypeScript Extensions (`src/types/game.ts`)

### 1. `AppScreen`

```ts
export type AppScreen = 'landing' | 'lobby' | 'solo-1v1' | 'voting';
```

### 2. `StartGateStatus`

Derived read-only state computed from `PartyLobby.players`.

| Field | Type | Constraints / Rules |
|-------|------|---------------------|
| `readyCount` | `number` | Count of players where `player.isReady === true` |
| `totalPlayers` | `number` | `lobby.players.length` (`0..25`) |
| `canStart` | `boolean` | `true` iff `totalPlayers >= 2 && readyCount === totalPlayers && lobby.status === 'waiting'` |
| `blockReason` | `string \| null` | `null` when `canStart === true`; `'Need at least 2 players to start.'` when `totalPlayers < 2`; `'Waiting for N player(s) to ready up.'` when `totalPlayers >= 2 && readyCount < totalPlayers` |

### 3. `StartGameResult`

```ts
export type StartGameResult =
  | { ok: true; lobby: PartyLobby }
  | { ok: false; reason: string };
```

## State Transitions

```text
Lobby (status: 'waiting')
  ├── Any player clicks READY UP / UNREADY ──► player.isReady = !player.isReady
  │                                            Re-evaluate StartGateStatus
  ├── Host updates PartySettings ────────────► lobby.settings updated (players' isReady preserved)
  │                                            Word Spawn Chance dimmed/disabled when randomWordEnabled = false
  ├── New player joins ──────────────────────► player added with isReady = false → canStart = false
  ├── Player leaves ─────────────────────────► player removed; if host left, next player becomes host
  │                                            Re-evaluate StartGateStatus
  └── Host clicks START GAME (canStart=true) ► lobby.status = 'in-progress'
                                               All connected clients transition to activeScreen = 'voting'
                                               Subsequent joinRoom calls return GAME_STARTED
```
