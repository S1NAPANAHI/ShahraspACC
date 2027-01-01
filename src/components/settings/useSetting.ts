import { useCallback, useEffect, useState } from 'react';
import { getSetting, setSetting, type Setting } from '@/lib/ipc/setting';

/**
 * Hook for a single editable setting, keyed by (key, profile_id).
 * Seeds from `defaultValue`, loads persisted value via `get_setting` on mount,
 * persists via `set_setting` on save. Returns form state + save/reset.
 */
export function useSetting(key: string, profileId: string, defaultValue: string) {
  const [value, setValue] = useState(defaultValue);
  const [pending, setPending] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const dirty = value !== defaultValue;

  useEffect(() => {
    let cancelled = false;
    getSetting(key, profileId).then((row: Setting | null) => {
      if (!cancelled && row) setValue(row.value);
    });
    return () => {
      cancelled = true;
    };
  }, [key, profileId]);

  const save = useCallback(async () => {
    setError(null);
    setPending(true);
    try {
      await setSetting(key, value, profileId);
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ذخیره با خطا مواجه شد');
    } finally {
      setPending(false);
    }
  }, [key, value, profileId]);

  const reset = useCallback(() => {
    setValue(defaultValue);
    setSaved(false);
    setError(null);
  }, [defaultValue]);

  return { value, setValue, pending, saved, error, dirty, save, reset };
}
