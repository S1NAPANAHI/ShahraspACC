'use client';

import { Toast as ToastPrimitive } from '@base-ui/react/toast';

import { anchoredToastManager } from './toast-managers';
import { AnchoredToasts } from './AnchoredToasts';
import { useAmbientDir } from './toast-utils';
import { AnchoredToastProviderProps } from './toast-types';

export function AnchoredToastProvider({
  children,
  portalProps,
  toastManager: manager = anchoredToastManager,
  ...props
}: AnchoredToastProviderProps) {
  const { dir, anchorRef } = useAmbientDir();

  return (
    <ToastPrimitive.Provider toastManager={manager} {...props}>
      <span ref={anchorRef} data-slot="toast-dir-anchor" style={{ display: 'contents' }}>
        {children}
      </span>
      <AnchoredToasts dir={dir} portalProps={portalProps} />
    </ToastPrimitive.Provider>
  );
}
