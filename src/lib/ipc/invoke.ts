import { invoke as tauriInvoke } from '@tauri-apps/api/core';

/**
 * Mock-data gate (dev only, D-046: default-on in DEV). Unset/`1` →
 * populated fixtures, `empty` → empty datasets, `off`/`0`/`false` →
 * real Tauri IPC. Production builds fold the branch away (DEV is
 * statically false) and the dynamically imported mock code is
 * excluded from the bundle (verified by grep over `dist/`).
 * The `MODE !== 'test'` guard keeps vitest (DEV=true there) off
 * fixtures so unit tests exercise their own invoke mocks.
 */
const MOCK_FLAG = import.meta.env.VITE_MOCK_DATA;
export const MOCK_ENABLED: boolean =
  import.meta.env.DEV &&
  import.meta.env.MODE !== 'test' &&
  MOCK_FLAG !== 'off' &&
  MOCK_FLAG !== '0' &&
  MOCK_FLAG !== 'false';

export const MOCK_EMPTY: boolean = import.meta.env.VITE_MOCK_DATA === 'empty';

/**
 * Single invoke chokepoint for all `src/lib/ipc/*` wrappers.
 * Mock mode routes to the in-memory handler registry; otherwise the
 * real Tauri command is invoked unchanged.
 */
export async function invoke<T>(cmd: string, args?: Record<string, unknown>): Promise<T> {
  if (MOCK_ENABLED) {
    const { handleMockCommand } = await import('@/lib/mock/handlers');
    return handleMockCommand(cmd, args) as Promise<T>;
  }
  return tauriInvoke<T>(cmd, args);
}
