import { readFileSync } from 'node:fs';
export function loadConfig() {
  return JSON.parse(readFileSync(new URL('./config/architecture.json', import.meta.url), 'utf-8'));
}
export const config = loadConfig();
