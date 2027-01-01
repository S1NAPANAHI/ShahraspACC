'use client';

import { Toast as ToastPrimitive } from '@base-ui/react/toast';

import { cn } from '@/lib/utils';
import { ToastData, ANCHORED_ROOT_BASE, toastAppearance } from './toast-utils';
import { AnchoredToastBody } from './AnchoredToastBody';

interface AnchoredToastsProps {
  dir?: 'ltr' | 'rtl';
  portalProps?: ToastPrimitive.Portal.Props;
}

export function AnchoredToasts({ dir = 'ltr', portalProps }: AnchoredToastsProps) {
  const { toasts } = ToastPrimitive.useToastManager();

  return (
    <ToastPrimitive.Portal data-slot="toast-portal-anchored" {...portalProps}>
      <ToastPrimitive.Viewport
        dir={dir}
        data-slot="toast-viewport-anchored"
        className="outline-none"
      >
        {toasts.map(toastItem => {
          const data = toastItem.data as ToastData | undefined;
          const variant = data?.variant ?? 'default';
          const toastDir = data?.dir ?? dir;
          const positionerProps = toastItem.positionerProps;

          if (!positionerProps?.anchor) {
            return null;
          }

          return (
            <ToastPrimitive.Positioner
              key={toastItem.id}
              data-slot="toast-positioner"
              dir={dir}
              side="bottom"
              sideOffset={8}
              align="center"
              className="z-50"
              toast={toastItem}
              {...positionerProps}
            >
              <ToastPrimitive.Root
                dir={toastDir}
                data-slot="toast-popup"
                data-variant={variant}
                toast={toastItem}
                className={cn(ANCHORED_ROOT_BASE, toastAppearance(variant))}
                {...data?.rootProps}
              >
                <AnchoredToastBody toast={toastItem} variant={variant} />
              </ToastPrimitive.Root>
            </ToastPrimitive.Positioner>
          );
        })}
      </ToastPrimitive.Viewport>
    </ToastPrimitive.Portal>
  );
}
