'use client';

import * as React from 'react';
import type { ToastVariant } from './toast-models';

export type ToastPosition =
  'top-start' | 'top-center' | 'top-end' | 'bottom-start' | 'bottom-center' | 'bottom-end';

export type PhysicalToastPosition =
  'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right';

export type ToastProviderProps = import('@base-ui/react/toast').Toast.Provider.Props & {
  position?: ToastPosition;
  portalProps?: import('@base-ui/react/toast').Toast.Portal.Props;
};

export type AnchoredToastProviderProps = import('@base-ui/react/toast').Toast.Provider.Props & {
  portalProps?: import('@base-ui/react/toast').Toast.Portal.Props;
};

export interface ToastData {
  variant?: ToastVariant;
  avatar?: React.ReactNode;
  dir?: 'ltr' | 'rtl';
  rootProps?: Omit<
    React.ComponentProps<typeof import('@base-ui/react/toast').Toast.Root>,
    'children' | 'className' | 'swipeDirection' | 'toast'
  >;
}

export { TOAST_ICONS } from './toast-models';
export type { ToastStatus, SwipeDirection, ToastVariant, ManagedToast } from './toast-models';
export { statusIconColor, toastAppearance } from './toast-styles';
