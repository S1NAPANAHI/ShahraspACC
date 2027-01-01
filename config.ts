import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const __dirname = dirname(fileURLToPath(import.meta.url));
export function loadConfig() {
  return JSON.parse(readFileSync(join(__dirname, 'architecture.json'), 'utf-8'));
}
export const config = loadConfig();
