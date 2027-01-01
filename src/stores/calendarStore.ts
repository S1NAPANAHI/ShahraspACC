import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';
import { toJalaali, toGregorian } from '@/components/ui/jalali';
import { getJalaliDaysInMonth } from '@/components/ui/jalaliHelpers';
export type CalendarEventType = 'entry' | 'invoice' | 'expense' | 'cheque' | 'tax' | 'custom';
export interface CalendarEvent {
  id: string;
  title: string;
  description?: string | null;
  date: string;
  startTime?: string | null;
  endTime?: string | null;
  type: CalendarEventType;
  linkedId?: string | null;
  recurring: 'none' | 'daily' | 'weekly' | 'monthly' | 'yearly';
  color: string;
  createdAt: string;
  updatedAt: string;
}
export interface CreateCalendarEventInput {
  title: string;
  description?: string | null;
  date: string;
  startTime?: string | null;
  endTime?: string | null;
  type: CalendarEventType;
  linkedId?: string | null;
  recurring: 'none' | 'daily' | 'weekly' | 'monthly' | 'yearly';
  color: string;
}
type IncomeExpenseType = 'income' | 'expense' | 'neutral';

interface DayTotals {
  income: number;
  expense: number;
  net: number;
}

interface DayIntensity {
  level: number;
  eventCount: number;
}

interface DayAggregateEvent {
  date: string;
  type: string;
  amount?: number | null;
  recurring?: 'none' | 'daily' | 'weekly' | 'monthly' | 'yearly';
}

function parseLocalDate(dateISO: string): Date {
  const [y, m, d] = dateISO.split('-').map(part => Number(part));
  return new Date(y, m - 1, d);
}

function formatISO(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function jalaliDayExists(jy: number, jm: number, jd: number): boolean {
  try {
    const roundTrip = toJalaali(toGregorian(jy, jm, jd));
    return roundTrip.jy === jy && roundTrip.jm === jm && roundTrip.jd === jd;
  } catch {
    return false;
  }
}

function classifyEventType(event: DayAggregateEvent): IncomeExpenseType {
  switch (event.type) {
    case 'entry':
    case 'invoice':
      return 'income';
    case 'expense':
    case 'tax':
      return 'expense';
    case 'cheque':
    case 'custom': {
      const amount = event.amount ?? 0;
      return amount > 0 ? 'income' : amount < 0 ? 'expense' : 'neutral';
    }
    default:
      return 'neutral';
  }
}

function eventOccursOn(event: DayAggregateEvent, dateISO: string): boolean {
  if (event.date === dateISO) return true;
  const recurring = event.recurring;
  if (!recurring || recurring === 'none') return false;
  const eventDay = parseLocalDate(event.date);
  const targetDay = parseLocalDate(dateISO);
  const { jm: ejm, jd: ejd } = toJalaali(eventDay);
  const { jy: tjy, jm: tjm, jd: tjd } = toJalaali(targetDay);
  switch (recurring) {
    case 'daily':
      return true;
    case 'weekly':
      return eventDay.getDay() === targetDay.getDay();
    case 'monthly':
      return ejd === tjd && jalaliDayExists(tjy, tjm, ejd);
    case 'yearly':
      return ejm === tjm && ejd === tjd;
    default:
      return false;
  }
}

function dayEventsOn(events: DayAggregateEvent[], dateISO: string): DayAggregateEvent[] {
  return events.filter(event => eventOccursOn(event, dateISO));
}

interface CalendarState {
  events: CalendarEvent[];
  loading: boolean;
  error: string;
  loadAll: () => Promise<void>;
  loadOne: (id: string) => Promise<void>;
  create: (input: CreateCalendarEventInput) => Promise<CalendarEvent>;
  update: (id: string, input: Partial<CreateCalendarEventInput>) => Promise<void>;
  remove: (id: string) => Promise<void>;
  getEventsForDay: (dateISO: string) => CalendarEvent[];
}

const STORAGE_KEY = 'ledger_calendar_events';

function loadFromStorage(): CalendarEvent[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function saveToStorage(events: CalendarEvent[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(events));
}

export const useCalendarStore = create<CalendarState>((set, get) => ({
  events: [],
  loading: false,
  error: '',

  loadAll: async () => {
    set({ loading: true, error: '' });
    try {
      const events = loadFromStorage();
      set({ events, loading: false });
    } catch (err) {
      set({ error: String(err), loading: false });
    }
  },

  loadOne: async (id: string) => {
    set({ loading: true, error: '' });
    try {
      const events = loadFromStorage();
      const event = events.find(e => e.id === id);
      if (!event) throw new Error('Calendar event not found');
      set({ loading: false });
    } catch (err) {
      set({ error: String(err), loading: false });
      throw err;
    }
  },

  create: async (input: CreateCalendarEventInput) => {
    set({ loading: true, error: '' });
    try {
      const now = new Date().toISOString();
      const event: CalendarEvent = {
        id: uuidv4(),
        title: input.title,
        description: input.description ?? null,
        date: input.date,
        startTime: input.startTime ?? null,
        endTime: input.endTime ?? null,
        type: input.type,
        linkedId: input.linkedId ?? null,
        recurring: input.recurring,
        color: input.color,
        createdAt: now,
        updatedAt: now,
      };
      const events = [...loadFromStorage(), event];
      saveToStorage(events);
      set({ events, loading: false });
      return event;
    } catch (err) {
      set({ error: String(err), loading: false });
      throw err;
    }
  },

  update: async (id: string, input: Partial<CreateCalendarEventInput>) => {
    set({ loading: true, error: '' });
    try {
      const events = loadFromStorage();
      const index = events.findIndex(e => e.id === id);
      if (index === -1) throw new Error('Calendar event not found');
      let updated = { ...events[index], ...input, updatedAt: new Date().toISOString() };
      events[index] = updated as CalendarEvent;
      saveToStorage(events);
      set({ events, loading: false });
    } catch (err) {
      set({ error: String(err), loading: false });
      throw err;
    }
  },
  remove: async (id: string) => {
    set({ loading: true, error: '' });
    try {
      const events = loadFromStorage().filter(e => e.id !== id);
      saveToStorage(events);
      set({ events, loading: false });
    } catch (err) {
      set({ error: String(err), loading: false });
      throw err;
    }
  },

  getEventsForDay: (dateISO: string) => {
    return get().events.filter(event => eventOccursOn(event, dateISO));
  },
}));

const computeCalendarDayTotals = (events: DayAggregateEvent[], dateISO: string): DayTotals => {
  let income = 0;
  let expense = 0;
  for (const event of dayEventsOn(events, dateISO)) {
    const amount = event.amount ?? 0;
    switch (classifyEventType(event)) {
      case 'income':
        income += amount;
        break;
      case 'expense':
        expense += Math.abs(amount);
        break;
      default:
        break;
    }
  }
  return { income, expense, net: income - expense };
};

const computeCalendarMonthTotals = (
  events: DayAggregateEvent[],
  viewYear: number,
  viewMonth: number
): DayTotals => {
  const daysInMonth = getJalaliDaysInMonth(viewYear, viewMonth);
  let income = 0;
  let expense = 0;
  for (let day = 1; day <= daysInMonth; day += 1) {
    const date = toGregorian(viewYear, viewMonth, day);
    const dateISO = formatISO(date);
    const totals = computeCalendarDayTotals(events, dateISO);
    income += totals.income;
    expense += totals.expense;
  }
  return { income, expense, net: income - expense };
};

const computeDayIntensity = (
  events: DayAggregateEvent[],
  dateISO: string,
  maxEventsInMonth: number
): DayIntensity => {
  const eventCount = dayEventsOn(events, dateISO).length;
  const level =
    maxEventsInMonth > 0 ? Math.min(4, Math.ceil((eventCount / maxEventsInMonth) * 4)) : 0;
  return { level, eventCount };
};

const computeMaxEventsInMonth = (
  events: DayAggregateEvent[],
  viewYear: number,
  viewMonth: number
): number => {
  const daysInMonth = getJalaliDaysInMonth(viewYear, viewMonth);
  let max = 0;
  for (let day = 1; day <= daysInMonth; day += 1) {
    const date = toGregorian(viewYear, viewMonth, day);
    const dateISO = formatISO(date);
    max = Math.max(max, dayEventsOn(events, dateISO).length);
  }
  return max;
};

export const calendarAggregates = {
  computeCalendarDayTotals,
  computeCalendarMonthTotals,
  computeDayIntensity,
  computeMaxEventsInMonth,
  classifyEventType,
};
