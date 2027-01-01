'use client';

import { Toast as ToastPrimitive } from '@base-ui/react/toast';

import { toastManager } from './toast-managers';
import { Toasts } from './Toasts';
import { useAmbientDir } from './toast-utils';
import { ToastProviderProps } from './toast-types';

export function ToastProvider({
  children,
  position = 'bottom-end',
  portalProps,
  toastManager: manager = toastManager,
  ...props
}: ToastProviderProps) {
  const { dir, anchorRef } = useAmbientDir();

  return (
    <ToastPrimitive.Provider toastManager={manager} {...props}>
      <span ref={anchorRef} data-slot="toast-dir-anchor" style={{ display: 'contents' }}>
        {children}
      </span>
      <Toasts position={position} dir={dir} portalProps={portalProps} />
    </ToastPrimitive.Provider>
  );
}
