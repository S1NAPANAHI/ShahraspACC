import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import AuthAvatarTile from './AuthAvatarTile';

describe('AuthAvatarTile', () => {
  it('renders children inside a 48px outlined tile', () => {
    render(
      <AuthAvatarTile>
        <span data-testid="auth-avatar-child">avatar</span>
      </AuthAvatarTile>
    );

    const child = screen.getByTestId('auth-avatar-child');
    const tile = child.parentElement;
    expect(tile).not.toBeNull();

    // --auth-avatar-tile is defined as 48px in src/styles/tokens.css and
    // exposed through src/styles/theme.css. jsdom does not resolve CSS
    // variables, so assert the token the primitive commits to.
    expect(tile!.style.width).toBe('var(--auth-avatar-tile)');
    expect(tile!.style.height).toBe('var(--auth-avatar-tile)');
    expect(tile!.style.borderRadius).toBe('10px');
    expect(tile!.style.border).toContain('rgba(255, 255, 255, 0.1)');
  });
});
