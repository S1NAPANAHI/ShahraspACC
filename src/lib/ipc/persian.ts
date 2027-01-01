import { invokeStruct } from './invokeStruct';

export async function normalizePersian(text: string): Promise<string> {
  return invokeStruct<string>('normalize_persian', { text });
}
