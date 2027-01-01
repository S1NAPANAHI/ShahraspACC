import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import MoneyText from './MoneyText';

describe('MoneyText', () => {
  it('groups digits and shows Persian numerals by default', () => {
    render(<MoneyText minor={123456} exponent={2} />);
    expect(screen.getByText('۱,۲۳۴.۵۶')).toBeTruthy();
  });

  it('shows Latin digits when digits="en"', () => {
    render(<MoneyText minor={123456} exponent={2} digits="en" />);
    expect(screen.getByText('1,234.56')).toBeTruthy();
  });

  it('renders a unit label next to the amount', () => {
    render(<MoneyText minor={5000} exponent={0} unit="تومان" />);
    expect(screen.getByText(/تومان/)).toBeTruthy();
  });

  it('applies a non-color tone indicator via data-dir', () => {
    const { container } = render(<MoneyText minor={-1000} exponent={2} tone="debit" />);
    const el = container.querySelector('[data-dir="debit"]');
    expect(el).toBeTruthy();
    expect(el?.textContent).toContain('۱۰.۰۰');
  });

  it('keeps the numeric value left-to-right', () => {
    render(<MoneyText minor={100} exponent={0} digits="en" />);
    expect(screen.getByText('100').getAttribute('dir')).toBe('ltr');
  });
});
