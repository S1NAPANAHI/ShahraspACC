import { Toast } from '@base-ui/react/toast';

/**
 * Workspace toast singleton (installed `@base-ui/react/toast` API).
 * The legacy files in `components/ui/toast*` target an older
 * `ToastPrimitive` API that the installed alpha no longer exports,
 * so the post-login workspace uses this manager + `WorkspaceToasts`.
 * Entry windows are frozen (D-U1) and do not use toasts.
 */
export const workspaceToastManager = Toast.createToastManager();

export type NotifyKind = 'success' | 'error' | 'info' | 'warning';

export function notify(kind: NotifyKind, title: string, description?: string): void {
  workspaceToastManager.add({ type: kind, title, description });
}

export function notifySuccess(title: string, description?: string): void {
  notify('success', title, description);
}

export function notifyError(title: string, description?: string): void {
  notify('error', title, description);
}
