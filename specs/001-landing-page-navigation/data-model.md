# Data Model: Landing Page & Navigation

**Feature**: `001-landing-page-navigation`  
**Date**: 2026-12-20

## Entities & TypeScript Interfaces

All Epic 1 shared types live in `src/types/game.ts` (extensible for Epics 2–7).

### 1. `GameTab`

Represents a game switcher tab in the top navigation bar.

| Field | Type | Constraints / Rules |
|-------|------|---------------------|
| `id` | `'complete-the-story' \| 'hangman'` | Unique identifier for the tab |
| `label` | `string` | Display text (`'Complete the Story'` or `'Hangman'`) |
| `status` | `'active' \| 'locked'` | `'complete-the-story'` is `'active'`; `'hangman'` is `'locked'` |
| `badge` | `string \| undefined` | `'PHASE 2'` for locked Hangman tab |
| `lockedMessage` | `string \| undefined` | `'Coming in Phase 2!'` shown in retro toast when clicked |

### 2. `GameMode`

Represents the selected entry path from the landing page into the floating entry modal.

```ts
export type GameMode = '1v1-cpu' | 'group-party' | 'join-party';
```

### 3. `EntryModalState`

Represents the state of the floating cosmic pixel-art entry modal overlay handed off to Epic 2.

| Field | Type | Constraints / Rules |
|-------|------|---------------------|
| `isOpen` | `boolean` | Default `false`; `true` when any mode CTA or valid quick-join is triggered |
| `mode` | `GameMode \| null` | `'1v1-cpu'`, `'group-party'`, or `'join-party'`; `null` when closed |
| `prefilledCode` | `string` | Empty string `''` unless opened via Quick-Join, in which case exactly 6 numeric digits (`^\d{6}$`) |

### 4. `QuickJoinFormState`

Local controlled state for the bottom quick-join code pill bar (`CODE: [ _ _ _ _ _ _ ]`).

| Field | Type | Constraints / Rules |
|-------|------|---------------------|
| `code` | `string` | Sanitized on every change/paste via `.replace(/\D/g, '').slice(0, 6)` |
| `error` | `string \| null` | Set when user submits with `code.length < 6` (e.g., `'Enter a 6-digit party code'`); cleared on next valid input |

### 5. `ToastNotice`

Transient retro feedback notice (used for locked `Hangman` tab clicks).

| Field | Type | Constraints / Rules |
|-------|------|---------------------|
| `message` | `string` | `'Coming in Phase 2!'` |
| `visible` | `boolean` | Auto-dismisses after `2800ms`; re-triggering resets timer without stacking |

## State Transitions

```text
LandingScreen (Idle: entryModal.isOpen = false)
  ├── Click "Hangman" tab ──────────────► Show/Refresh Toast ("Coming in Phase 2!", 2800ms timer)
  │                                       Active tab remains "Complete the Story"
  ├── Click "PLAY NOW" ─────────────────► entryModal = { isOpen: true, mode: 'group-party', prefilledCode: '' }
  ├── Click "1v1 VS CPU" ───────────────► entryModal = { isOpen: true, mode: '1v1-cpu', prefilledCode: '' }
  ├── Click "GROUP PARTY" ──────────────► entryModal = { isOpen: true, mode: 'group-party', prefilledCode: '' }
  ├── Quick-Join Submit (< 6 digits) ───► Inline error shown; modal remains closed
  ├── Quick-Join Submit (6 digits) ─────► entryModal = { isOpen: true, mode: 'join-party', prefilledCode: '849201' }
  └── Modal Close / Back / Escape ──────► entryModal = { isOpen: false, mode: null, prefilledCode: '' }
```

## Validation Rules

1. **Quick-Join Party Code**:
   - Strip all non-digit characters on input and paste (`849-201` → `849201`, `abc123` → `123`).
   - Hard maximum length of `6` digits.
   - Submission requires explicit `JOIN` button click or `Enter` key press (no auto-submit on 6th digit).
   - Submission with fewer than 6 digits MUST display an inline validation error and MUST NOT open the modal.
2. **Timer Cleanup**:
   - The toast auto-dismiss timer MUST be cleared whenever a new toast trigger fires and on component unmount.
