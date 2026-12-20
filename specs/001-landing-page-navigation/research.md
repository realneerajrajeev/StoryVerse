# Research & Technical Decisions: Landing Page & Navigation

**Feature**: `001-landing-page-navigation`  
**Date**: 2026-12-20

## 1. Frontend Build & Tailwind CSS Setup

- **Decision**: Bootstrap a Vite + React 18+ + TypeScript (`strict: true`) SPA using Tailwind CSS
  v3 (`tailwindcss`, `postcss`, `autoprefixer`) with custom cosmic pixel-art theme tokens in
  `tailwind.config.js` and pixel-border utility classes in `src/index.css`.
- **Rationale**: Matches `.specify/memory/constitution.md` directly, produces zero-config static
  bundles in `dist/` for Cloudflare Pages (with `public/_redirects` SPA fallback `/* /index.html 200`),
  and supports deterministic utility classes for all 10 `design_system_specification.md` color tokens
  and `Press Start 2P` / `Silkscreen` font families.
- **Alternatives Considered**:
  - Plain CSS Modules without Tailwind: Rejected because the constitution mandates Tailwind CSS
    with custom pixel-art utility classes.
  - Next.js / SSR framework: Rejected because the constitution mandates React 18+ with Vite and
    static Cloudflare Pages hosting.

## 2. Cosmic Starfield & Portal Backdrop Rendering

- **Decision**: Render `StarfieldBg` with deterministic, lightweight CSS pixel-star layers
  (positioned `2px`/`3px` square dots using CSS keyframe opacity twinkle with stepped timing
  `steps(4)` / `steps(6)`) paired with a crisp pixel-art SVG/CSS ancient stone-pillar & glowing
  cyan energy portal focal backdrop. Wrap the application in Framer Motion's
  `<MotionConfig reducedMotion="user">` and add `@media (prefers-reduced-motion: reduce)` CSS rules
  to halt all starfield twinkling and ambient portal pulses.
- **Rationale**: `design_system_specification.md` explicitly recommends subtle CSS twinkling pixel
  stars on `#040712` with low CPU cost rather than heavy `<canvas>` loops, and requires strict
  respect for `prefers-reduced-motion: reduce`.
- **Alternatives Considered**:
  - HTML5 `<canvas>` particle loop: Rejected due to higher CPU/battery drain on mobile phones and
    explicit guidance in `design_system_specification.md`.
  - Raster background image: Rejected because large raster assets bloat initial load and blur on
    high-DPI displays compared to crisp CSS/SVG pixel geometry.

## 3. Stepped Pixel Borders & Retro Motion

- **Decision**: Implement reusable pixel-art utility classes (`.pixel-border`, `.pixel-border-cyan`,
  `.pixel-btn-primary`, `.pixel-btn-secondary`, `.pixel-code-pill`) with `border-radius: 0px`,
  `2px`/`3px` solid borders, stepped `box-shadow` bevels (`0 4px 0 #38BDF8` for primary buttons
  shifting `translateY(2px)` on `:active`), and `image-rendering: pixelated;` on all pixel icons.
  Use Framer Motion with stepped easing (`ease: (t) => Math.floor(t * 6) / 6`) for modal and toast
  transitions.
- **Rationale**: Enforces Principle II (Authentic Cosmic Pixel-Art Aesthetic) across all components
  and avoids generic rounded SaaS styling.
- **Alternatives Considered**:
  - `clip-path` polygon borders: Rejected as the sole border mechanism because `clip-path` clips
    focus outlines and outer shadows; `box-shadow` + `border` preserves crisp accessibility focus
    rings and bevel depth.

## 4. State Management & Epic 2 Modal Handoff

- **Decision**: Manage landing entry modal state (`isOpen`, `mode`: `'1v1-cpu' | 'group-party' | 'join-party'`,
  `prefilledCode`: `string`) in a lightweight Zustand UI/navigation slice (`src/store/useNavigationStore.ts`)
  so `LandingScreen`, `TopNav`, `QuickJoinBar`, and `EntryModal` communicate cleanly without prop
  drilling, while leaving Epic 2 (`ProfilePartyModal` form contents) to plug directly into the same
  `PixelModal` shell and store state.
- **Rationale**: Aligns with the constitution's Zustand standard and the clarified requirement that
  all landing CTAs (`1v1 VS CPU`, `GROUP PARTY`, `PLAY NOW`, and Quick-Join `JOIN`) open a floating
  cosmic pixel-art modal overlay over the dimmed portal background.
- **Alternatives Considered**:
  - React Router separate page route for Epic 2 entry: Rejected during `/speckit-clarify` (Option A
    selected to match `design_system_specification.md`'s floating modal blueprint).
  - Local `useState` inside `LandingScreen`: Viable for Epic 1 alone, but a Zustand store makes
    Epic 2 Profile/Lobby integration seamless without refactoring.

## 5. Toast Notification Deduplication & Timer Safety

- **Decision**: Implement a dedicated `PixelToast` component + timer ref hook where clicking the
  locked `Hangman` tab clears any existing timeout before scheduling a fresh `2800ms` auto-dismiss
  timer, and always clears the timer in a `useEffect` cleanup on unmount.
- **Rationale**: Prevents toast stacking on rapid clicks (Edge Case) and satisfies the constitution's
  Input Safety & Edge Cases rule requiring all timers to cleanly clear on unmount.
- **Alternatives Considered**:
  - Third-party toast library (e.g., `sonner`, `react-hot-toast`): Rejected to avoid off-theme
    default styling and unnecessary bundle weight for a single retro pixel toast.

## 6. Testing & Verification Strategy

- **Decision**: Configure Vitest + `@testing-library/react` + `@testing-library/user-event` +
  `@testing-library/jest-dom` + `jsdom` for automated component and user-flow tests, paired with
  `tsc --noEmit` + `npm run build` for strict TypeScript and Vite production bundling verification.
- **Rationale**: Fast, native Vite integration with zero extra bundler config; enables deterministic
  verification of every Epic 1 acceptance scenario (tabs, toast deduplication, quick-join
  sanitization/validation/Enter+JOIN submission, modal handoff, keyboard navigation, and reduced
  motion).
- **Alternatives Considered**:
  - Jest: Rejected because Vitest shares Vite's exact TypeScript and alias pipeline out of the box.
