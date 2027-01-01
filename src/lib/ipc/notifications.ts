import { invoke } from '@/lib/ipc/invoke';
import type {
  CreateNotificationInput,
  DismissNotificationInput,
  ListNotificationsInput,
  MarkAllNotificationsReadInput,
  MarkNotificationReadInput,
  Notification,
} from '@/types/notification';

export async function createNotification(
  input: CreateNotificationInput,
): Promise<Notification> {
  return invoke<Notification>('create_notification', input as unknown as Record<string, unknown>);
}

export async function listNotifications(
  input: ListNotificationsInput,
): Promise<Notification[]> {
  return invoke<Notification[]>('list_notifications', input as unknown as Record<string, unknown>);
}

export async function markNotificationRead(
  input: MarkNotificationReadInput,
): Promise<void> {
  return invoke<void>('mark_notification_read', input as unknown as Record<string, unknown>);
}

export async function markAllNotificationsRead(
  input: MarkAllNotificationsReadInput,
): Promise<void> {
  return invoke<void>(
    'mark_all_notifications_read',
    input as unknown as Record<string, unknown>,
  );
}

export async function dismissNotification(
  input: DismissNotificationInput,
): Promise<void> {
  return invoke<void>('dismiss_notification', input as unknown as Record<string, unknown>);
}
