import { invoke } from './invoke';

export async function normalizePersian(text: string): Promise<string> {
  return invoke<string>('normalize_persian', { text });
}
