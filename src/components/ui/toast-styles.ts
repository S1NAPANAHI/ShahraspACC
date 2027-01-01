'use client';

export function statusIconColor(type?: string): string | undefined {
  switch (type) {
    case 'success':
      return 'text-success';
    case 'info':
      return 'text-info';
    case 'warning':
      return 'text-warning';
    case 'error':
      return 'text-destructive';
    default:
      return undefined;
  }
}

export function toastAppearance(variant: import('./toast-models').ToastVariant): string {
  switch (variant) {
    case 'x':
      return 'rounded-full border-0 bg-neutral-900 text-white shadow-[var(--shadow-elevation-lg)] before:hidden dark:bg-neutral-50 dark:text-neutral-900';
    default:
      return 'rounded-2xl border bg-[color-mix(in_srgb,var(--popover),var(--color-black)_calc(1%*max(0,var(--toast-index,0))))] text-popover-foreground not-dark:bg-clip-padding shadow-[var(--shadow-elevation-md)] before:hidden data-expanded:bg-popover dark:bg-[color-mix(in_srgb,var(--popover),var(--color-black)_calc(6%*max(0,var(--toast-index,0))))] dark:data-expanded:bg-popover';
  }
}
