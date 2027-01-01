import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';

import { FullscreenToggle } from './FullscreenToggle';

const { isFullscreen, setFullscreen } = vi.hoisted(() => ({
  isFullscreen: vi.fn(),
  setFullscreen: vi.fn(),
}));

vi.mock('@tauri-apps/api/window', () => ({
  getCurrentWindow: () => ({ isFullscreen, setFullscreen }),
}));

describe('FullscreenToggle', () => {
  let fullscreen = false;

  beforeEach(() => {
    fullscreen = false;
    isFullscreen.mockReset().mockImplementation(() => Promise.resolve(fullscreen));
    setFullscreen.mockReset().mockImplementation(async (next: boolean) => {
      fullscreen = next;
    });
  });

  it('enters and exits full-screen and exposes state to assistive tech', async () => {
    render(<FullscreenToggle />);

    const enter = await screen.findByRole('button', { name: 'تمام صفحه' });
    expect(enter).toHaveAttribute('aria-pressed', 'false');

    fireEvent.click(enter);
    await waitFor(() => expect(setFullscreen).toHaveBeenCalledWith(true));

    const exit = await screen.findByRole('button', { name: 'خروج از تمام صفحه' });
    expect(exit).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(exit);
    await waitFor(() => expect(setFullscreen).toHaveBeenLastCalledWith(false));
  });

  it('hides itself when the Tauri window API is unavailable', async () => {
    isFullscreen.mockRejectedValueOnce(new Error('not in Tauri'));
    render(<FullscreenToggle />);

    await waitFor(() => expect(screen.queryByRole('button')).not.toBeInTheDocument());
  });
});
