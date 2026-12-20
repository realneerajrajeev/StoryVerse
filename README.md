<div align="center">

<img src="./public/cosmic-portal-bg.jpg" alt="StoryVerse — Cosmic 16-Bit Pixel Art Portal" width="100%" />

<br />

# ✦ STORYVERSE — Complete the Story ✦

**Build Stories. Master Words. Rule the Party.**

A 16-bit Cosmic Pixel-Art collaborative storytelling & vocabulary party game — play **Player vs CPU** solo or host a live **Group Party (up to 25 players)** with **zero paid API keys**.

<p>
  <img src="https://img.shields.io/badge/React-18+-61DAFB?style=for-the-badge&logo=react&logoColor=040712" alt="React 18+" />
  <img src="https://img.shields.io/badge/TypeScript-Strict-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript Strict" />
  <img src="https://img.shields.io/badge/Vite-6-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-3-38BDF8?style=for-the-badge&logo=tailwindcss&logoColor=040712" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Vitest-57_Tests_Passing-4ADE80?style=for-the-badge&logo=vitest&logoColor=040712" alt="Vitest" />
  <img src="https://img.shields.io/badge/Paid_API_Keys-Zero-FACC15?style=for-the-badge" alt="Zero Paid API Keys" />
</p>

</div>

---

## ✨ Highlights

| Feature | Description |
| :--- | :--- |
| **🤖 Player vs CPU** | Practice anytime solo against **StoryBot CPU** — a 100% local keyword-matching & template story engine with zero external APIs. |
| **🎉 Group Party (Max 25)** | Host a room with a unique **6-digit party code**, copyable invite pill, duplicate-name protection, and live lobby ready check. |
| **🗳️ 60s Opening Vote** | 4 office-themed story starters dealt locally. Shows live vote counts & who hasn't voted yet — resolves early the instant everyone votes! |
| **🎮 Flexible Turn Control** | Party creator toggles between **Host Only** (everyone speaks through the host's device) and **Own Device** (active player plays from their own screen). |
| **🎙️ Voice & Text Modes** | Built-in Web Speech API transcription (`START VOICE` → `END VOICE` → review → `SUBMIT`) with automatic mic permission prompt and Text Mode fallback. |
| **📚 Tiered Word Challenges** | 48 curated vocabulary prompts with meanings: **Easy** (1 word), **Medium** (2 words, e.g. *blue umbrella*), and **Hard** (3–4 word idioms, e.g. *out of the blue*). |
| **🌿 Git-Commit Story Timeline** | Every submitted line snaps onto a glowing vertical cyan Git-commit graph with avatar, highlighted challenge phrase, speed multiplier tag, and points badge. |
| **🏆 Local Critics & Tie-Breaker** | Evaluates **Grammatical Accuracy**, **Story Flow Continuity**, **Pacing**, and **Vocabulary** to 2 decimal places (`XX.XX`) for Fair Best Story Line & Tie-Breaker awards. |
| **🌗 Dark & Light Themes** | Switch seamlessly between **Cosmic Night** and **Daybreak Mode**, each with its own bespoke 16-bit pixel-art portal artwork and animated transitions. |
| **📱 Mobile-First Responsive** | Playable from `360px` phones to `1440px+` desktops with a sticky right-side scoreboard on desktop and a compact swipeable score rail on mobile. |

---

## 🎯 Scoring & Speed Multiplier

Base points are awarded for every valid submitted sentence:

- **`+5 PTS` (Base)** — Valid sentence incorporating the accepted random word/phrase
- **`+3 PTS` (Base)** — Valid sentence without the random word/phrase (skipped, omitted, or none rolled)
- **`0 PTS`** — Turn timer expires with no submission

When a timed turn is active, fast responses multiply the base score (`basePoints × multiplier`):

| Turn Timer | Remaining Time → Multiplier |
| :--- | :--- |
| **60s** | `50–60s` → **`x5`** · `40–50s` → **`x4`** · `30–40s` → **`x3`** · `20–30s` → **`x2`** · `0–20s` → **`x1`** |
| **45s** | `35–45s` → **`x4`** · `25–35s` → **`x3`** · `15–25s` → **`x2`** · `0–15s` → **`x1`** |
| **30s** | `20–30s` → **`x3`** · `10–20s` → **`x2`** · `0–10s` → **`x1`** |
| **∞ (Unlimited)** | No countdown timeout · Base points at **`x1`** |

> **Tie-Breaker Rule:** If two or more players finish tied for 1st place in points, the Critic Engine compares their **average Story Grammar & Critics score to 2 decimal places** (`XX.XX`) to crown the winner fairly.

---

## 🚀 Quick Start

### Prerequisites
- **Node.js 18+** and **npm**

### 1. Install dependencies
```bash
npm install
```

### 2. Start the development server
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in Chrome or Edge.

### 3. Run the automated test suite & production build
```bash
npm test
npm run build
```

---

## 🌐 Optional: Cross-Device Multiplayer (Supabase Realtime Free Tier)

Out of the box, StoryVerse works **zero-config** across browser tabs on the same device using `BroadcastChannel` + `localStorage`.

To enable **cross-device live multiplayer**, copy `.env.example` to `.env` and add your free Supabase project credentials:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-public-key
```

Restart `npm run dev` (or set these variables in **Cloudflare Pages** → *Settings → Environment Variables*).

---

## ☁️ Deploying to Cloudflare Pages

1. Connect this repository to **Cloudflare Pages**.
2. Set **Build command** to `npm run build` and **Build output directory** to `dist`.
3. `public/_redirects` is already included for SPA routing (`/* /index.html 200`).

---

## 🗂️ Project Structure

```text
StoryVerse/
├── public/
│   ├── favicon.svg                  # 16-bit glowing cosmic star favicon
│   ├── cosmic-portal-bg.jpg         # Dark theme pixel-art portal artwork
│   ├── cosmic-portal-light-bg.jpg   # Light theme pixel-art daylight portal artwork
│   └── _redirects                   # Cloudflare Pages SPA fallback
├── src/
│   ├── engine/                      # 100% pure, zero-API TypeScript game engines
│   │   ├── starters.json            # 24 office-themed opening sentences
│   │   ├── vocabulary.json          # 48 tiered prompts (Easy 1w / Medium 2w / Hard 3–4w)
│   │   ├── starterEngine.ts         # Dealing, voting tally & tie-breaker logic
│   │   ├── turnEngine.ts            # Turn order, phrase matching & second-wise multiplier scoring
│   │   ├── cpuEngine.ts             # Local StoryBot CPU response generator
│   │   └── criticEngine.ts          # Decimal-precision grammar, story-flow & awards evaluator
│   ├── services/
│   │   └── realtime.ts              # Supabase Realtime Broadcast/Presence + local multi-tab fallback
│   ├── store/                       # Zustand stores (Navigation, Player, Lobby, Game, Theme)
│   ├── components/                  # Pixel UI primitives, HostConsole, CommitTimeline, ThemeToggle
│   ├── pages/                       # Landing, SoloEntry, Lobby, Voting, Gameplay, Results
│   └── utils/                       # Avatar auto-cropper & Web Speech API session helper
└── tests/                           # 7 Vitest + Testing Library integration & unit suites (57 tests)
```

---

## 🗺️ Roadmap

- [x] **Phase 1 — Complete the Story:** Landing, Profiles & 25-Player Parties, 60s Early-Finish Voting, Host & Own-Device Turns, Voice/Text Input, Tiered Vocabulary, Speed Multiplier Scoring, Player vs CPU, Critics Score & Tie-Breaker Awards, Dark & Light Themes.
- [ ] **Phase 2 — Hangman:** Unlocking the locked `HANGMAN [PHASE 2]` tab in the top navigation bar.

---

<div align="center">
  <sub>Built with React, TypeScript, Tailwind CSS, Framer Motion, Zustand, and 16-bit Cosmic Pixel Art.</sub>
</div>
