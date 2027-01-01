'use client';

import {
  ToastPosition,
  PhysicalToastPosition,
  SwipeDirection,
  statusIconColor,
  toastAppearance,
} from './toast-types';

export type { ToastData, ManagedToast, ToastPosition, PhysicalToastPosition } from './toast-types';
export { TOAST_ROOT_BASE, ANCHORED_ROOT_BASE, useAmbientDir } from './toast-constants';

export function resolveToastPosition(
  position: ToastPosition,
  dir: 'ltr' | 'rtl'
): PhysicalToastPosition {
  const [vertical, horizontal] = position.split('-') as [
    'top' | 'bottom',
    'start' | 'center' | 'end',
  ];

  if (horizontal === 'center') {
    return `${vertical}-center` as PhysicalToastPosition;
  }

  const isStart = horizontal === 'start';
  const isPhysicalRight = (isStart && dir === 'rtl') || (!isStart && dir === 'ltr');

  return `${vertical}-${isPhysicalRight ? 'right' : 'left'}` as PhysicalToastPosition;
}

export function getSwipeDirection(position: PhysicalToastPosition): SwipeDirection[] {
  const vertical: SwipeDirection = position.startsWith('top') ? 'up' : 'down';

  if (position.includes('center')) return [vertical];
  if (position.includes('left')) return ['left', vertical];
  return ['right', vertical];
}

export { statusIconColor, toastAppearance };
