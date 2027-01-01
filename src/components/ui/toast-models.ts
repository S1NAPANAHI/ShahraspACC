'use client';

export const TOAST_ICONS = {
  success: 'success',
  info: 'info',
  warning: 'warning',
  error: 'error',
  loading: 'loading',
} as const;

export type ToastStatus = keyof typeof TOAST_ICONS;

export type SwipeDirection = 'up' | 'down' | 'left' | 'right';

export type ToastVariant = 'default' | 'x';

export type ManagedToast = ReturnType<
  typeof import('@base-ui/react/toast').Toast.useToastManager
>['toasts'][number];
