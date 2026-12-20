# Research & Technical Decisions: Lobby & Party Settings

**Feature**: `003-lobby-party-settings`  
**Date**: 2026-12-20

## 1. Pure Start-Gate Evaluator (`evaluateStartGate`)

- **Decision**: Extract a pure TypeScript helper `evaluateStartGate(lobby: PartyLobby | null): StartGateStatus`
  in `src/store/useLobbyStore.ts` that computes `readyCount`, `totalPlayers`, `canStart`
  (`totalPlayers >= 2 && readyCount === totalPlayers`), and a human-readable `blockReason`.
- **Rationale**: Keeps the exact all-ready gate logic deterministic, reusable in both the UI
  (`LobbyScreen`) and service-side validation (`realtime.ts` `startGame`), and trivially unit-testable
  across edge cases (1 player, partial ready, late joiner, player leave, un-ready).
- **Alternatives Considered**:
  - Computing inline inside `LobbyScreen.tsx` only: Rejected because `startGame` in `realtime.ts`
    must enforce the same invariant defensively.

## 2. Synchronized Transition to Voting Screen

- **Decision**: Extend `AppScreen` with `'voting'`. When the host clicks `START GAME`,
  `realtime.ts` sets `lobby.status = 'in-progress'` and broadcasts the updated `PartyLobby` to all
  subscribers. `LobbyScreen` observes `lobby.status === 'in-progress'` in a `useEffect` and calls
  `setActiveScreen('voting')`, guaranteeing every connected tab/device advances simultaneously.
- **Rationale**: Eventual state-driven navigation eliminates race conditions between separate
  "start_game" events and room-state updates, and automatically blocks late joiners because
  `joinRoom` already rejects any room where `status !== 'waiting'`.
- **Alternatives Considered**:
  - Separate imperative `game_started` event only: Rejected because a client reconnecting or
    receiving state slightly later could miss an ephemeral event if `lobby.status` were not the
    source of truth.

## 3. Ready Toggle & Settings Preservation

- **Decision**: Implement `toggleReady(code, playerId)` in `src/services/realtime.ts` and
  `useLobbyStore.ts` so any connected player (including the host, per Q1) can freely flip their own
  `isReady` boolean while `lobby.status === 'waiting'`. Keep `updateSettings` preserving existing
  `player.isReady` flags (per Q3), and keep `Word Spawn Chance` visible in a dimmed, disabled state
  when `randomWordEnabled === false` (per Q2, already styled in `PartySettingsPanel.tsx`).
- **Rationale**: Minimizes friction in large 25-player lobbies while keeping every player card
  consistent (`READY` mint green vs `WAITING...` muted slate).

## 4. Cross-Device Supabase Realtime Handshake

- **Decision**: Enhance `createSupabaseRoomService` in `src/services/realtime.ts` to support
  cross-device `room_join_request` / `room_join_response` Broadcast handshakes on
  `storyverse:room:<code>` (with a 2.5s timeout fallback to `NOT_FOUND`) alongside `room_state`
  broadcasts for `toggleReady`, `updateSettings`, and `startGame`.
- **Rationale**: Closes the Epic 2 convergence gap so real multi-device sessions on Supabase Free
  Tier work seamlessly without a custom backend server, while local multi-tab `BroadcastChannel` +
  `localStorage` remains zero-config when env vars are unset.
