import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Entries from './Entries';

describe('Entries', () => {
  it('shows the create-entry CTA button and the empty-state CTA', () => {
    render(
      <MemoryRouter initialEntries={['/entries']}>
        <Entries entries={[]} loading={false} error="" onChanged={vi.fn()} />
      </MemoryRouter>
    );

    expect(screen.getByRole('button', { name: /ثبت.*جدید/ })).toBeInTheDocument();
    expect(screen.getByText(/هنوز سندی ثبت نشده است/)).toBeInTheDocument();
    expect(screen.getByText(/با دکمه «ثبت.*جدید»/)).toBeInTheDocument();
  });

  it('renders the page header and KPI strip', () => {
    render(
      <MemoryRouter initialEntries={['/entries']}>
        <Entries entries={[]} loading={false} error="" onChanged={vi.fn()} />
      </MemoryRouter>
    );

    expect(screen.getByText(/فهرست اسناد دفتر روزنامه/)).toBeInTheDocument();
    expect(screen.getByText(/کل اسناد/)).toBeInTheDocument();
  });
});
