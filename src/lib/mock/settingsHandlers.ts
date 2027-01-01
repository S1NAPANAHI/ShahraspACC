const clone = <T>(v: T): T => structuredClone(v);
const NOW = () => new Date().toISOString();

/** In-memory settings store for mock mode, keyed by (key, profile_id). */
const settingsDb = {
  _store: new Map<string, { key: string; value: string; profile_id: string; updated_at: string }>(),
  _key(k: string, profile_id: string) {
    return `${profile_id}::${k}`;
  },
  get(key: string, profile_id: string) {
    return this._store.get(this._key(key, profile_id)) ?? null;
  },
  upsert(key: string, value: string, profile_id: string) {
    const k = this._key(key, profile_id);
    const row = {
      key,
      value,
      profile_id,
      updated_at: NOW(),
    };
    this._store.set(k, row);
    return clone(row);
  },
  list(profile_id: string, section?: string) {
    const prefix = section ?? '';
    return [...this._store.values()].filter(
      r => r.profile_id === profile_id && r.key.startsWith(prefix)
    );
  },
};

export function handleMockSettingsCommand(cmd: string, args?: Record<string, unknown>): unknown {
  switch (cmd) {
    case 'get_setting': {
      const key = String(args?.key ?? '');
      const profile_id = String(args?.profile_id ?? '');
      return settingsDb.get(key, profile_id);
    }
    case 'set_setting':
    case 'upsert_setting': {
      const key = String(args?.key ?? '');
      const value = String(args?.value ?? '');
      const profile_id = String(args?.profile_id ?? '');
      if (!key || !profile_id) throw new Error('Mock: key and profile_id are required');
      return settingsDb.upsert(key, value, profile_id);
    }
    case 'get_section_settings': {
      const profile_id = String(args?.profile_id ?? '');
      const section = args?.section as string | undefined;
      if (!profile_id) throw new Error('Mock: profile_id is required');
      return settingsDb.list(profile_id, section);
    }
    default:
      throw new Error(`Mock: unhandled settings IPC command "${cmd}"`);
  }
}
