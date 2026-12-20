import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, act, fireEvent, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LandingScreen } from '../src/pages/LandingScreen';
import { useNavigationStore } from '../src/store/useNavigationStore';
import { usePlayerStore } from '../src/store/usePlayerStore';

describe('Epic 1: Landing Page & Navigation', () => {
  beforeEach(() => {
    window.localStorage.clear();
    useNavigationStore.getState().closeEntryModal();
    useNavigationStore.getState().setActiveScreen('landing');
    usePlayerStore.getState().hydrateFromStorage();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('US-1.1 — Game Selection Tabs & Top Navigation', () => {
    it('renders STORYVERSE brand, active Complete the Story tab, locked Hangman PHASE 2 tab, and PLAY NOW CTA', () => {
      render(<LandingScreen />);

      expect(screen.getByText('STORYVERSE')).toBeInTheDocument();

      const nav = screen.getByRole('navigation', { name: /game selection/i });
      const activeTab = within(nav).getByRole('button', { name: /complete the story/i });
      const lockedTab = within(nav).getByRole('button', { name: /hangman/i });

      expect(activeTab).toHaveAttribute('aria-current', 'page');
      expect(lockedTab).toHaveAttribute('aria-disabled', 'true');
      expect(within(lockedTab).getByText('PHASE 2')).toBeInTheDocument();

      expect(screen.getByRole('button', { name: /play now/i })).toBeInTheDocument();
    });

    it('shows a single non-stacking "Coming in Phase 2!" toast when Hangman is clicked and auto-dismisses it', async () => {
      vi.useFakeTimers();
      render(<LandingScreen />);

      const lockedTab = screen.getByRole('button', { name: /hangman/i });
      fireEvent.click(lockedTab);
      fireEvent.click(lockedTab);
      fireEvent.click(lockedTab);

      const toasts = screen.getAllByRole('status');
      expect(toasts).toHaveLength(1);
      expect(toasts[0]).toHaveTextContent('Coming in Phase 2!');

      const nav = screen.getByRole('navigation', { name: /game selection/i });
      expect(within(nav).getByRole('button', { name: /complete the story/i })).toHaveAttribute(
        'aria-current',
        'page',
      );

      await act(async () => {
        await vi.advanceTimersByTimeAsync(2800);
      });
      expect(screen.queryByRole('status')).not.toBeInTheDocument();
    });

    it('opens the floating CREATE PARTY modal when PLAY NOW is clicked and closes it on X', async () => {
      const user = userEvent.setup();
      render(<LandingScreen />);

      await user.click(screen.getByRole('button', { name: /play now/i }));

      const dialog = screen.getByRole('dialog');
      expect(within(dialog).getByRole('heading', { name: /create party/i })).toBeInTheDocument();

      await user.click(within(dialog).getByRole('button', { name: /close modal/i }));
      expect(useNavigationStore.getState().entryModal.isOpen).toBe(false);
    });
  });

  describe('US-1.2 — Choose Game Mode & Quick-Join Party Code', () => {
    it('renders Hero eyebrow, uppercase title, subtitle, and both mode buttons with MAX 25 badge', () => {
      render(<LandingScreen />);

      expect(screen.getByText('LEVEL UP YOUR VOCABULARY')).toBeInTheDocument();
      const heading = screen.getByRole('heading', { level: 1, name: /complete the story/i });
      expect(heading).toBeInTheDocument();

      expect(screen.getByRole('button', { name: /player vs cpu/i })).toBeInTheDocument();
      const groupBtn = screen.getByRole('button', { name: /group party/i });
      expect(groupBtn).toBeInTheDocument();
      expect(within(groupBtn).getByText('MAX 25')).toBeInTheDocument();
    });

    it('opens the floating entry modal in PLAYER VS CPU mode when PLAYER VS CPU is clicked', async () => {
      const user = userEvent.setup();
      render(<LandingScreen />);

      await user.click(screen.getByRole('button', { name: /player vs cpu/i }));

      const dialog = screen.getByRole('dialog');
      expect(within(dialog).getByRole('heading', { name: /player vs cpu setup/i })).toBeInTheDocument();
      expect(useNavigationStore.getState().entryModal.mode).toBe('1v1-cpu');
    });

    it('opens the floating entry modal in GROUP PARTY mode when GROUP PARTY is clicked', async () => {
      const user = userEvent.setup();
      render(<LandingScreen />);

      await user.click(screen.getByRole('button', { name: /group party/i }));

      const dialog = screen.getByRole('dialog');
      expect(within(dialog).getByRole('heading', { name: /create party/i })).toBeInTheDocument();
      expect(useNavigationStore.getState().entryModal.mode).toBe('group-party');
    });

    it('validates incomplete quick-join code and blocks modal opening', async () => {
      const user = userEvent.setup();
      render(<LandingScreen />);

      const input = screen.getByLabelText(/code:/i);
      await user.type(input, '123');
      await user.click(screen.getByRole('button', { name: /join/i }));

      expect(screen.getByRole('alert')).toHaveTextContent(/6-digit numeric party code/i);
      expect(input).toHaveAttribute('aria-invalid', 'true');
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('sanitizes pasted hyphenated code "849-201" to "849201" without auto-submitting, then opens JOIN PARTY modal with pre-filled code on explicit JOIN click', async () => {
      const user = userEvent.setup();
      render(<LandingScreen />);

      const input = screen.getByLabelText(/code:/i) as HTMLInputElement;
      await user.click(input);
      await user.paste('849-201');

      expect(input.value).toBe('849201');
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

      await user.click(screen.getByRole('button', { name: /join/i }));

      const dialog = screen.getByRole('dialog');
      expect(within(dialog).getByRole('heading', { name: /join party/i })).toBeInTheDocument();
      const modalCodeInput = within(dialog).getByLabelText(/6-digit party code/i) as HTMLInputElement;
      expect(modalCodeInput.value).toBe('849201');
    });

    it('submits valid 6-digit quick-join code when pressing Enter', async () => {
      const user = userEvent.setup();
      render(<LandingScreen />);

      const input = screen.getByLabelText(/code:/i);
      await user.type(input, '552091{Enter}');

      const dialog = screen.getByRole('dialog');
      expect(within(dialog).getByRole('heading', { name: /join party/i })).toBeInTheDocument();
      const modalCodeInput = within(dialog).getByLabelText(/6-digit party code/i) as HTMLInputElement;
      expect(modalCodeInput.value).toBe('552091');
    });
  });

  describe('US-1.3 — Cosmic Pixel-Art Presentation & Accessibility', () => {
    it('renders decorative StarfieldBg as aria-hidden, single H1, and clean footer without corner feature callouts', () => {
      render(<LandingScreen />);

      const starfield = screen.getByTestId('starfield-bg');
      expect(starfield).toHaveAttribute('aria-hidden', 'true');

      expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
      expect(screen.queryByText(/100% local play/i)).not.toBeInTheDocument();
      expect(screen.queryByText(/voice & text turn modes/i)).not.toBeInTheDocument();
      expect(screen.queryByText(/git-commit live story timeline/i)).not.toBeInTheDocument();
      expect(screen.queryByText(/critics score & best line awards/i)).not.toBeInTheDocument();
    });

    it('closes the entry modal when pressing Escape', async () => {
      const user = userEvent.setup();
      render(<LandingScreen />);

      await user.click(screen.getByRole('button', { name: /player vs cpu/i }));
      expect(screen.getByRole('dialog')).toBeInTheDocument();

      await user.keyboard('{Escape}');
      expect(useNavigationStore.getState().entryModal.isOpen).toBe(false);
    });

    it('toggles between dark and light themes and persists preference to localStorage', async () => {
      const user = userEvent.setup();
      render(<LandingScreen />);

      const toggleBtn = screen.getByTestId('theme-toggle');
      expect(document.documentElement.getAttribute('data-theme')).toBe('dark');

      await user.click(toggleBtn);
      expect(document.documentElement.getAttribute('data-theme')).toBe('light');
      expect(window.localStorage.getItem('storyverse:theme')).toBe('light');

      await user.click(toggleBtn);
      expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
      expect(window.localStorage.getItem('storyverse:theme')).toBe('dark');
    });
  });
});
