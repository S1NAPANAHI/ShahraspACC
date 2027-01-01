'use client';

import { Toast as ToastPrimitive } from '@base-ui/react/toast';
import { cn } from '@/lib/utils';
import {
  CircleAlertIcon,
  CircleCheckIcon,
  InfoIcon,
  Loader2Icon,
  TriangleAlertIcon,
} from 'lucide-react';

import { TOAST_ICONS, ToastData, ToastVariant, ManagedToast, statusIconColor } from './toast-types';

const ICON_COMPONENTS = {
  success: CircleCheckIcon,
  info: InfoIcon,
  warning: TriangleAlertIcon,
  error: CircleAlertIcon,
  loading: Loader2Icon,
} as const;

interface AnchoredToastBodyProps {
  toast: ManagedToast;
  variant: ToastVariant;
}

export function AnchoredToastBody({ toast, variant }: AnchoredToastBodyProps) {
  const data = toast.data as ToastData | undefined;
  const Icon = toast.type ? ICON_COMPONENTS[toast.type as keyof typeof TOAST_ICONS] : undefined;

  if (variant === 'x') {
    return (
      <ToastPrimitive.Content
        data-slot="toast-content"
        className="pointer-events-auto flex items-center gap-1.5 overflow-hidden px-2 py-1.5 text-xs transition-opacity duration-250 data-behind:opacity-0 data-expanded:opacity-100"
      >
        <span className="flex size-5 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white/10 dark:bg-neutral-900/10 [&>svg]:pointer-events-none [&>svg:not([class*='size-'])]:size-3">
          {data?.avatar ??
            (Icon && (
              <Icon
                className={cn('in-data-[type=loading]:animate-spin', statusIconColor(toast.type))}
              />
            ))}
        </span>
        <div className="flex min-w-0 flex-col">
          <ToastPrimitive.Title
            data-slot="toast-title"
            className="truncate text-xs font-semibold"
          />
          <ToastPrimitive.Description
            data-slot="toast-description"
            className="truncate text-[11px] text-white/60 dark:text-neutral-900/60"
          />
        </div>
      </ToastPrimitive.Content>
    );
  }

  return (
    <ToastPrimitive.Content
      data-slot="toast-content"
      className="pointer-events-auto flex items-center gap-1.5 overflow-hidden px-2 py-1.5 text-xs transition-opacity duration-250 data-behind:opacity-0 data-expanded:opacity-100"
    >
      {Icon && (
        <span
          data-slot="toast-icon"
          className="shrink-0 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-3.5"
        >
          <Icon
            className={cn('in-data-[type=loading]:animate-spin', statusIconColor(toast.type))}
          />
        </span>
      )}
      <div className="flex min-w-0 flex-col">
        <ToastPrimitive.Title data-slot="toast-title" className="text-xs font-medium" />
        <ToastPrimitive.Description
          data-slot="toast-description"
          className="text-[11px] text-muted-foreground"
        />
      </div>
    </ToastPrimitive.Content>
  );
}
