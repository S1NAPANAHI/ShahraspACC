/// <reference types="vite/client" />
/// <reference types="@tauri-apps/api" />

interface ImportMetaEnv {
  readonly VITE_APP_VERSION: string;
  /** Mock-data dev mode: '1' = populated fixtures, 'empty' = empty datasets. Dev builds only. */
  readonly VITE_MOCK_DATA?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
