'use client';

import { Toast as ToastPrimitive } from '@base-ui/react/toast';
import {
  CircleAlertIcon,
  CircleCheckIcon,
  InfoIcon,
  Loader2Icon,
  TriangleAlertIcon,
  XIcon,
} from 'lucide-react';

import { Button, buttonVariants } from '@/components/ui/button';

import { TOAST_ICONS, ToastData, ToastVariant, ManagedToast, statusIconColor } from './toast-types';
import { cn as cnUtil } from '@/lib/utils';

const ICON_COMPONENTS = {
  success: CircleCheckIcon,
  info: InfoIcon,
  warning: TriangleAlertIcon,
  error: CircleAlertIcon,
  loading: Loader2Icon,
} as const;

interface ToastBodyProps {
  toast: ManagedToast;
  variant: ToastVariant;
}

export function ToastBody({ toast, variant }: ToastBodyProps) {
  const data = toast.data as ToastData | undefined;
  const Icon = toast.type ? ICON_COMPONENTS[toast.type as keyof typeof TOAST_ICONS] : undefined;

  if (variant === 'x') {
    return (
      <ToastPrimitive.Content
        data-slot="toast-content"
        className="pointer-events-auto flex items-start gap-2.5 overflow-hidden py-2.5 ps-2.5 pe-3 text-sm transition-opacity duration-250 data-behind:opacity-0 data-expanded:opacity-100"
      >
        <span className="flex size-9 shrink-0 items-center justify-center self-center overflow-hidden rounded-full bg-white/10 dark:bg-neutral-900/10 [&>svg]:pointer-events-none [&>svg:not([class*='size-'])]:size-4">
          {data?.avatar ??
            (Icon && (
              <Icon
                className={cnUtil(
                  'in-data-[type=loading]:animate-spin',
                  statusIconColor(toast.type)
                )}
              />
            ))}
        </span>
        <div className="flex min-w-0 flex-1 flex-col">
          <ToastPrimitive.Title
            data-slot="toast-title"
            className="truncate text-sm font-semibold"
          />
          <ToastPrimitive.Description
            data-slot="toast-description"
            className="truncate text-xs text-white/60 dark:text-neutral-900/60"
          />
        </div>
        <ToastPrimitive.Action
          data-slot="toast-action"
          render={
            <button
              type="button"
              className={cnUtil(
                buttonVariants({ size: 'xs' }),
                'shrink-0 bg-white text-neutral-900 hover:bg-white/90 dark:bg-neutral-900 dark:text-white dark:hover:bg-neutral-900/90'
              )}
            />
          }
        />
        <ToastPrimitive.Close
          aria-label="Close toast"
          data-slot="toast-close"
          render={<button type="button" />}
          className="relative shrink-0 self-center rounded-full p-1 text-white/60 after:absolute after:-inset-2 after:content-[''] hover:bg-white/10 hover:text-white dark:text-neutral-900/60 dark:hover:bg-neutral-900/10 dark:hover:text-neutral-900"
        >
          <XIcon className="size-3.5" />
        </ToastPrimitive.Close>
      </ToastPrimitive.Content>
    );
  }

  return (
    <ToastPrimitive.Content
      data-slot="toast-content"
      className="pointer-events-auto flex items-start gap-3 overflow-hidden p-4 text-sm transition-opacity duration-250 data-behind:opacity-0 data-expanded:opacity-100"
    >
      {Icon && (
        <span
          data-slot="toast-icon"
          className="mt-0.5 shrink-0 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4"
        >
          <Icon
            className={cnUtil('in-data-[type=loading]:animate-spin', statusIconColor(toast.type))}
          />
        </span>
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <ToastPrimitive.Title data-slot="toast-title" className="text-sm font-medium" />
        <ToastPrimitive.Description
          data-slot="toast-description"
          className="text-sm text-muted-foreground"
        />
      </div>
      <ToastPrimitive.Action
        data-slot="toast-action"
        render={<Button variant="outline" size="xs" />}
        className="shrink-0"
      />
      <ToastPrimitive.Close
        aria-label="Close toast"
        data-slot="toast-close"
        render={<Button variant="ghost" size="icon-xs" />}
        className="relative shrink-0 text-muted-foreground after:absolute after:-inset-2 after:content-[''] hover:text-foreground"
      >
        <XIcon />
      </ToastPrimitive.Close>
    </ToastPrimitive.Content>
  );
}
