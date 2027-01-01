import { invoke } from './invoke';

/**
 * Invoke a Tauri command that takes a single struct parameter.
 *
 * Tauri deserializes the struct from the exact parameter key (`input`), not from
 * the top-level payload. Passing the fields flat produces
 * `missing required key input`; the envelope must be `{ input: { ... } }`.
 */
export function invokeStruct<T, I extends object = object>(
  command: string,
  input: I
): Promise<T> {
  return invoke<T>(command, { input } as Record<string, unknown>);
}