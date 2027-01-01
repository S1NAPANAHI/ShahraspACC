import { create } from 'zustand';
import type {
  Notification,
  CreateNotificationInput,
  MarkNotificationReadInput,
  MarkAllNotificationsReadInput,
  DismissNotificationInput,
  ListNotificationsInput,
} from '@/types/notification';
import {
  createNotification,
  listNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  dismissNotification,
} from '@/lib/ipc/notifications';

interface NotificationsState {
  notifications: Notification[];
  loading: boolean;
  error: string | null;
  loadAll: (input: ListNotificationsInput) => Promise<void>;
  create: (input: CreateNotificationInput) => Promise<Notification>;
  markRead: (input: MarkNotificationReadInput) => Promise<void>;
  markAllRead: (input: MarkAllNotificationsReadInput) => Promise<void>;
  dismiss: (input: DismissNotificationInput) => Promise<void>;
  setError: (message: string | null) => void;
  clearError: () => void;
}

export const useNotificationsStore = create<NotificationsState>(set => ({
  notifications: [],
  loading: false,
  error: null,

  loadAll: async input => {
    set({ loading: true, error: null });
    try {
      const notifications = await listNotifications(input);
      set({ notifications, loading: false });
    } catch (err) {
      set({ error: String(err), loading: false });
    }
  },

  create: async input => {
    set({ loading: true, error: null });
    try {
      const notification = await createNotification(input);
      set(state => ({
        notifications: [notification, ...state.notifications],
        loading: false,
      }));
      return notification;
    } catch (err) {
      set({ error: String(err), loading: false });
      throw err;
    }
  },

  markRead: async input => {
    set({ loading: true, error: null });
    try {
      await markNotificationRead(input);
      set(state => ({
        notifications: state.notifications.map(n =>
          n.id === input.notification_id ? { ...n, read: true } : n
        ),
        loading: false,
      }));
    } catch (err) {
      set({ error: String(err), loading: false });
      throw err;
    }
  },

  markAllRead: async input => {
    set({ loading: true, error: null });
    try {
      await markAllNotificationsRead(input);
      set(state => ({
        notifications: state.notifications.map(n =>
          n.profile_id === input.profile_id ? { ...n, read: true } : n
        ),
        loading: false,
      }));
    } catch (err) {
      set({ error: String(err), loading: false });
      throw err;
    }
  },

  dismiss: async input => {
    set({ loading: true, error: null });
    try {
      await dismissNotification(input);
      set(state => ({
        notifications: state.notifications.filter(n => n.id !== input.notification_id),
        loading: false,
      }));
    } catch (err) {
      set({ error: String(err), loading: false });
      throw err;
    }
  },

  setError: message => set({ error: message }),
  clearError: () => set({ error: null }),
}));
