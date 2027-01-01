const DUPLICATE_USERNAME_PATTERNS = [
  'username already exists',
  'unique constraint failed: users.username',
  'duplicate username',
];

const UNKNOWN_ERROR = 'خطای نامشخص؛ لطفاً دوباره تلاش کنید.';

/**
 * Normalize a Tauri/IPC rejection into a human-readable string.
 *
 * Tauri v2 can reject with an `AppError` payload (`{ code, message }`), a
 * plain string (some IPC/serialization failures), an `Error`, or an object
 * with only a `code`. The old `(error as Error).message` cast turned all of
 * those into `undefined`, which hid the real failure from the user.
 */
export function getErrorMessage(error: unknown): string {
  if (error === null || error === undefined) return UNKNOWN_ERROR;

  if (typeof error === 'string') {
    const trimmed = error.trim();
    if (!trimmed) return UNKNOWN_ERROR;

    // Some Tauri/IPC layers serialize the error payload as a JSON string.
    if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
      try {
        const nested = getErrorMessage(JSON.parse(trimmed));
        if (nested !== UNKNOWN_ERROR && nested !== trimmed) return nested;
      } catch {
        // Not JSON; treat it as the message.
      }
    }

    return trimmed;
  }

  if (error instanceof Error) {
    return error.message || String(error);
  }

  if (typeof error === 'object') {
    const record = error as Record<string, unknown>;

    for (const key of ['message', 'error', 'detail', 'reason'] as const) {
      const value = record[key];
      if (typeof value === 'string' && value.trim()) return value.trim();
      if (value instanceof Error && value.message) return value.message;
    }

    if ('code' in record) {
      const code = record.code;
      if (typeof code === 'string' || typeof code === 'number') {
        const message = getErrorMessage(record.message ?? record.error ?? record.detail);
        if (message && message !== UNKNOWN_ERROR) return message;
        return `خطای فنی (کد: ${String(code)})`;
      }
    }

    try {
      const json = JSON.stringify(error);
      if (json && json !== '{}') return json;
    } catch {
      // Circular or unserializable value; fall through to String().
    }

    return UNKNOWN_ERROR;
  }

  return String(error);
}

/**
 * Detect duplicate-username failures from both the friendly backend error and
 * SQLite's raw constraint text. A lost IPC response followed by a retry is a
 * real case: the first profile may already be committed while the client saw
 * an error, so the retry must recover the existing profile instead of failing.
 */
export function isDuplicateUsernameError(error: unknown): boolean {
  const message = getErrorMessage(error).toLowerCase();
  return DUPLICATE_USERNAME_PATTERNS.some(pattern => message.includes(pattern));
}
