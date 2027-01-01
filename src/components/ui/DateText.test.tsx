import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import DateText from './DateText';

describe('DateText', () => {
  it('renders a Gregorian date as a Persian (Jalali) date', () => {
    render(<DateText value="2024-03-20" />);
    expect(screen.getByText('۱۴۰۳/۰۱/۰۱')).toBeTruthy();
  });

  it('renders a long-month Jalali date', () => {
    render(<DateText value="2024-12-05" longMonth />);
    expect(screen.getByText('۱۵ آذر ۱۴۰۳')).toBeTruthy();
  });

  it('exposes a machine-readable dateTime attribute', () => {
    render(<DateText value="2024-03-20" />);
    expect(screen.getByText('۱۴۰۳/۰۱/۰۱').getAttribute('dateTime')).toContain('2024-03-20');
  });

  it('shows a fallback for an invalid value', () => {
    render(<DateText value="not-a-date" fallback="نامعتبر" />);
    expect(screen.getByText('نامعتبر')).toBeTruthy();
  });
});
