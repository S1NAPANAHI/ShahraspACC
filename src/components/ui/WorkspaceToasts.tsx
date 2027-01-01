import { Toast } from '@base-ui/react/toast';
import { CircleAlertIcon, CircleCheckIcon, InfoIcon, TriangleAlertIcon, XIcon } from 'lucide-react';
import { workspaceToastManager } from '@/lib/notify';

const TYPE_ICONS: Record<string, typeof CircleCheckIcon> = {
  success: CircleCheckIcon,
  error: CircleAlertIcon,
  warning: TriangleAlertIcon,
  info: InfoIcon,
};

const TYPE_COLOR: Record<string, string> = {
  success: 'var(--color-success)',
  error: 'var(--color-error)',
  warning: 'var(--color-warning)',
  info: 'var(--color-info)',
};

function ToastList() {
  const { toasts } = Toast.useToastManager();
  return (
    <Toast.Portal>
      <Toast.Viewport
        dir="rtl"
        className="fixed bottom-4 start-4 z-[70] flex w-[min(92vw,360px)] flex-col gap-2"
      >
        {toasts.map(toast => {
          const Icon = TYPE_ICONS[String(toast.type ?? 'info')] ?? InfoIcon;
          const color = TYPE_COLOR[String(toast.type ?? 'info')] ?? 'var(--color-info)';
          return (
            <Toast.Root
              key={toast.id}
              toast={toast}
              className="flex items-start gap-3 rounded-lg border p-3 shadow-md"
              style={{
                background: 'var(--color-surface-raised, var(--color-surface))',
                borderColor: 'var(--color-border)',
                color: 'var(--color-text-primary)',
              }}
            >
              <span aria-hidden="true" className="mt-0.5 shrink-0" style={{ color }}>
                <Icon className="size-5" />
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <Toast.Title className="text-sm font-medium">{toast.title}</Toast.Title>
                {toast.description ? (
                  <Toast.Description
                    className="text-xs"
                    style={{ color: 'var(--color-text-secondary)' }}
                  >
                    {toast.description}
                  </Toast.Description>
                ) : null}
              </span>
              <Toast.Close
                aria-label="بستن اعلان"
                render={<button type="button" />}
                className="shrink-0 rounded p-1 focus-visible:outline-none focus-visible:ring-2"
                style={{ color: 'var(--color-text-secondary)' }}
              >
                <XIcon className="size-4" />
              </Toast.Close>
            </Toast.Root>
          );
        })}
      </Toast.Viewport>
    </Toast.Portal>
  );
}

/** Mounted once by the shell `Layout`; renders `workspaceToastManager` toasts (Persian RTL). */
export function WorkspaceToasts({ children }: { children: React.ReactNode }) {
  return (
    <Toast.Provider toastManager={workspaceToastManager}>
      {children}
      <ToastList />
    </Toast.Provider>
  );
}
