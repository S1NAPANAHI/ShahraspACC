import { invokeStruct } from '@/lib/ipc/invokeStruct';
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
  return invokeStruct<Notification>('create_notification', input);
}

export async function listNotifications(
  input: ListNotificationsInput,
): Promise<Notification[]> {
  return invokeStruct<Notification[]>('list_notifications', input);
}

export async function markNotificationRead(
  input: MarkNotificationReadInput,
): Promise<void> {
  return invokeStruct<void>('mark_notification_read', input);
}

export async function markAllNotificationsRead(
  input: MarkAllNotificationsReadInput,
): Promise<void> {
  return invokeStruct<void>('mark_all_notifications_read', input);
}

export async function dismissNotification(
  input: DismissNotificationInput,
): Promise<void> {
  return invokeStruct<void>('dismiss_notification', input);
}
