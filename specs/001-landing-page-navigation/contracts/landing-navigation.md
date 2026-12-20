# UI & Component Contracts: Landing Page & Navigation

**Feature**: `001-landing-page-navigation`  
**Date**: 2026-12-20

Because Epic 1 is a 100% client-side, zero-API-key UI feature, its external contracts are the
component interfaces, store actions, and accessibility/visual contracts exposed to Epic 2 and users.

## 1. Navigation Store Contract (`src/store/useNavigationStore.ts`)

```ts
export interface NavigationStore {
  entryModal: EntryModalState;
  openEntryModal: (mode: GameMode, prefilledCode?: string) => void;
  closeEntryModal: () => void;
}
```

- `openEntryModal('1v1-cpu')` → opens modal with `mode: '1v1-cpu'`, `prefilledCode: ''`.
- `openEntryModal('group-party')` → opens modal with `mode: 'group-party'`, `prefilledCode: ''`.
- `openEntryModal('join-party', '849201')` → sanitizes code to 6 digits and opens modal with
  `mode: 'join-party'`, `prefilledCode: '849201'`.
- `closeEntryModal()` → resets `entryModal` to `{ isOpen: false, mode: null, prefilledCode: '' }`.

## 2. Reusable Pixel Primitive Contracts (`src/components/`)

### `PixelButton`
- **Props**:
  - `variant`: `'primary' | 'secondary' | 'ghost'`
    - `'primary'` (`Sky Glow`): `#7CC8FF` fill, `#040712` text, `0 4px 0 #38BDF8` bevel shadow, `translate-y-[2px]` on `:active`.
    - `'secondary'` (`Ghost Cyan`): `#0A132C`/transparent fill, `2px solid #38BDF8`, white/cyan text, cyan glow on hover.
    - `'ghost'`: muted slate styling for secondary/dismiss actions.
  - Standard HTML button props (`onClick`, `type`, `disabled`, `aria-label`, `className`, `children`).
- **Typography**: `Press Start 2P`, uppercase, `0.75rem`–`0.85rem`.

### `PixelModal`
- **Props**:
  - `isOpen: boolean`
  - `onClose: () => void`
  - `title: string`
  - `children: React.ReactNode`
- **Behavior**:
  - Renders centered floating cosmic card (`#0A132C` fill, stepped `#38BDF8` border) over a dimmed
    portal backdrop (`rgba(4, 7, 18, 0.78)`).
  - Supports closing via explicit Back/Close button, backdrop click, or `Escape` key.
  - Sets `role="dialog"`, `aria-modal="true"`, and `aria-labelledby`.

### `StarfieldBg`
- **Props**:
  - `className?: string`
- **Behavior**:
  - Renders deep-space `#040712` background with CSS twinkling pixel stars and centered glowing
    cyan energy portal framed by ancient pixel stone pillars.
  - Marks decorative layers `aria-hidden="true"`.
  - Respects `prefers-reduced-motion: reduce` by disabling all twinkle/pulse animations.

### `PixelToast`
- **Props**:
  - `message: string | null`
  - `onDismiss?: () => void`
- **Behavior**:
  - Renders a single non-stacking retro pixel toast (`role="status"`, `aria-live="polite"`) when
    `message` is non-null.

## 3. Landing Screen Visual & Accessibility Contract (`src/pages/LandingScreen.tsx`)

| Region | Required Elements | Keyboard / A11y Contract |
|--------|-------------------|--------------------------|
| Top Nav | `STORYVERSE` brand mark (left), `Complete the Story` active tab + `Hangman` locked tab with pixel padlock & `PHASE 2` badge (center), `PLAY NOW` primary button (right) | `<header>` + `<nav aria-label="Game selection">`; `Complete the Story` has `aria-current="page"`; `Hangman` is focusable and announces locked Phase 2 status (`aria-disabled="true"`) while still triggering the `"Coming in Phase 2!"` toast on click/Enter/Space |
| Hero | Eyebrow `LEVEL UP YOUR VOCABULARY`, H1 `COMPLETE THE STORY`, concise subtitle, `1v1 VS CPU` secondary button, `GROUP PARTY` (`MAX 25`) primary button | Single `<h1>` for headline; visible cyan focus ring on all buttons |
| Bottom Bar | Bottom-left & bottom-right `★` star-bullet feature callouts; centered `CODE: [ _ _ _ _ _ _ ]` quick-join pill bar with `JOIN` button and inline validation message | `<form>` with `<label>` (sr-only or visible `CODE:`), `inputMode="numeric"`, `maxLength={6}`, `aria-invalid` + `aria-describedby` for validation errors |
| Entry Modal Handoff | Floating `PixelModal` displaying the selected mode (`1v1 VS CPU`, `GROUP PARTY`, or `JOIN PARTY`), pre-filled 6-digit code if present, Phase 1 Epic 2 placeholder notice, and `BACK TO LANDING` button | Focusable close button, `Escape` key dismiss |
