export type NotificationType =
  | 'default'
  | 'success'
  | 'info'
  | 'warning'
  | 'error'
  | 'overdue'
  | 'due-soon'
  | 'draft'
  | 'backup';

export interface Notification {
  id: string;
  profile_id: string;
  type: NotificationType;
  title: string;
  message: string | null;
  timestamp: string;
  read: boolean;
  action_type: string | null;
  action_label: string | null;
  dismissible: boolean;
  created_at: string;
}

export interface CreateNotificationInput {
  profile_id: string;
  type: string;
  title: string;
  message: string | null;
  timestamp: string | null;
  action_type: string | null;
  action_label: string | null;
  dismissible: boolean | null;
}

export interface MarkNotificationReadInput {
  notification_id: string;
}

export interface MarkAllNotificationsReadInput {
  profile_id: string;
}

export interface DismissNotificationInput {
  notification_id: string;
}

export interface ListNotificationsInput {
  profile_id: string;
}
