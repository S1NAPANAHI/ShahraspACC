'use client';

import { Toast as ToastPrimitive } from '@base-ui/react/toast';

import { cn } from '@/lib/utils';
import {
  ToastData,
  ToastPosition,
  resolveToastPosition,
  getSwipeDirection,
  TOAST_ROOT_BASE,
  toastAppearance,
} from './toast-utils';
import { ToastBody } from './ToastBody';

interface ToastsProps {
  position?: ToastPosition;
  dir?: 'ltr' | 'rtl';
  portalProps?: ToastPrimitive.Portal.Props;
}

export function Toasts({ position = 'bottom-end', dir = 'ltr', portalProps }: ToastsProps) {
  const { toasts } = ToastPrimitive.useToastManager();
  const physicalPosition = resolveToastPosition(position, dir);
  const swipeDirection = getSwipeDirection(physicalPosition);

  return (
    <ToastPrimitive.Portal data-slot="toast-portal" {...portalProps}>
      <ToastPrimitive.Viewport
        dir={dir}
        data-slot="toast-viewport"
        data-position={physicalPosition}
        className={cn(
          'pointer-events-none fixed z-60 mx-auto flex w-[calc(100%-var(--toast-inset)*2)] max-w-90 [--toast-inset:--spacing(4)] sm:[--toast-inset:--spacing(8)]',
          'data-[position*=top]:top-(--toast-inset)',
          'data-[position*=bottom]:bottom-(--toast-inset)',
          'data-[position*=left]:left-(--toast-inset)',
          'data-[position*=right]:right-(--toast-inset)',
          'data-[position*=center]:left-1/2 data-[position*=center]:-translate-x-1/2'
        )}
      >
        {toasts.map(toastItem => {
          const data = toastItem.data as ToastData | undefined;
          const variant = data?.variant ?? 'default';
          const toastDir = data?.dir ?? dir;

          return (
            <ToastPrimitive.Root
              key={toastItem.id}
              dir={toastDir}
              data-slot="toast"
              data-position={physicalPosition}
              data-variant={variant}
              swipeDirection={swipeDirection}
              toast={toastItem}
              className={cn(TOAST_ROOT_BASE, toastAppearance(variant))}
              {...data?.rootProps}
            >
              <ToastBody toast={toastItem} variant={variant} />
            </ToastPrimitive.Root>
          );
        })}
      </ToastPrimitive.Viewport>
    </ToastPrimitive.Portal>
  );
}
