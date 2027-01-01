import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import AuthButton from './AuthButton';

describe('AuthButton', () => {
  it('renders the primary variant', () => {
    render(
      <div dir="rtl">
        <AuthButton variant="primary">Primary</AuthButton>
      </div>
    );
    const button = screen.getByRole('button', { name: 'Primary' });
    expect(button).not.toBeDisabled();
    expect(button.style.height).toBe('var(--auth-input-height)');
    expect(button.style.borderRadius).toBe('var(--auth-input-radius)');
    expect(button.style.background).toBe('rgb(245, 158, 11)');
    expect(button.style.color).toBe('rgb(9, 9, 11)');
  });

  it('renders the secondary variant', () => {
    render(<AuthButton variant="secondary">Secondary</AuthButton>);
    const button = screen.getByRole('button', { name: 'Secondary' });
    expect(button).not.toBeDisabled();
    expect(button.style.height).toBe('var(--auth-input-height)');
    expect(button.style.background).toBe('rgba(255, 255, 255, 0.1)');
  });

  it('renders the ghost variant', () => {
    render(<AuthButton variant="ghost">Ghost</AuthButton>);
    const button = screen.getByRole('button', { name: 'Ghost' });
    expect(button).not.toBeDisabled();
    expect(button.style.background).toBe('none');
  });

  it('renders the disabled state', () => {
    render(
      <div dir="rtl">
        <AuthButton disabled>Primary</AuthButton>
      </div>
    );
    expect(screen.getByRole('button', { name: 'Primary' })).toBeDisabled();
  });
});
