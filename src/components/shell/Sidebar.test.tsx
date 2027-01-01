import { describe, expect, it } from 'vitest';
import { defaultNavItems } from './Sidebar';

describe('Sidebar navigation', () => {
  it('consolidates new entries under اسناد', () => {
    expect(defaultNavItems.some(item => item.to === '/new')).toBe(false);
    expect(defaultNavItems.some(item => item.to === '/entries' && item.label === 'اسناد')).toBe(
      true
    );
  });
});
