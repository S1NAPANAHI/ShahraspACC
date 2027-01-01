import { toGregorian } from './jalali';
import { getJalaliDaysInMonth } from './jalaliHelpers';

export interface ColoredEvent {
  id: string;
  title: string;
  date: string;
  type: string;
  amount?: number | null;
  color?: string | null;
  recurring?: 'none' | 'daily' | 'weekly' | 'monthly' | 'yearly' | null;
  startTime?: string | null;
  endTime?: string | null;
  linkedId?: string | null;
  description?: string | null;
}

/**
 * Google Calendar-inspired soft pastel palette (400-scale).
 * Mid-saturation for legibility on both the workspace charcoal surface and the
 * light entry palette; paired with tinted fills (color + opacity) so color is
 * never the only signal for event type.
 */
export const CATEGORY_COLOR: Record<string, string> = {
  entry: '#22d3ee',
  invoice: '#a78bfa',
  expense: '#f87171',
  cheque: '#fb923c',
  tax: '#c084fc',
  custom: '#f472b6',
};

function resolveEventColor(e: ColoredEvent): string {
  if (e.color) return e.color;
  return CATEGORY_COLOR[e.type] ?? '#22d3ee';
}

function classifyEventType(e: ColoredEvent): 'income' | 'expense' | 'neutral' {
  const amount = e.amount ?? 0;
  switch (e.type) {
    case 'entry':
    case 'invoice':
      return 'income';
    case 'expense':
    case 'tax':
      return 'expense';
    case 'cheque':
    case 'custom':
      return amount > 0 ? 'income' : amount < 0 ? 'expense' : 'neutral';
    default:
      return 'neutral';
  }
}

function computeDaySpending(
  events: ColoredEvent[],
  dateISO: string
): { income: number; expense: number; net: number } {
  let income = 0;
  let expense = 0;
  for (const e of events) {
    if (e.date !== dateISO) continue;
    const amount = e.amount ?? 0;
    const cat = classifyEventType(e);
    if (cat === 'income') income += amount;
    else if (cat === 'expense') expense += Math.abs(amount);
  }
  return { income, expense, net: income - expense };
}

function computeDaySpendingIntensity(
  events: ColoredEvent[],
  dateISO: string,
  maxSpending: number
): { level: number; amount: number } {
  const { expense } = computeDaySpending(events, dateISO);
  const level = maxSpending > 0 ? Math.min(4, Math.ceil((expense / maxSpending) * 4)) : 0;
  return { level, amount: expense };
}

function computeMaxDaySpending(
  events: ColoredEvent[],
  viewYear: number,
  viewMonth: number
): number {
  const daysInMonth = getJalaliDaysInMonth(viewYear, viewMonth);
  let max = 0;
  for (let day = 1; day <= daysInMonth; day += 1) {
    const date = toGregorian(viewYear, viewMonth, day);
    const dateISO = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    const { expense } = computeDaySpending(events, dateISO);
    max = Math.max(max, expense);
  }
  return max;
}

export const calendarFns = {
  resolveEventColor,
  classifyEventType,
  computeDaySpending,
  computeDaySpendingIntensity,
  computeMaxDaySpending,
};
