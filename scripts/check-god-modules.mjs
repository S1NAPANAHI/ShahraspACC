import { readFileSync } from 'node:fs';
import { walkFiles } from './_walk.mjs';
import { config } from '../config.mjs';

const MAX_LINES = config.thresholds.maxLines;
const MAX_EXPORTS = config.thresholds.maxExports;

async function main() {
  const files = walkFiles('src');
  const violations = [];

  for (const file of files) {
    const content = readFileSync(file, 'utf-8');
    const lines = content.split('\n').length;

    // Count named exports (export const/function/class/interface/type)
    const exportMatches = content.match(/^export\s+(const|function|class|interface|type)\s+\w+/gm) || [];
    const exportCount = exportMatches.length;

    if (lines > MAX_LINES) {
      violations.push(`${file}: ${lines} lines (max ${MAX_LINES})`);
    }
    if (exportCount > MAX_EXPORTS) {
      violations.push(`${file}: ${exportCount} exports (max ${MAX_EXPORTS})`);
    }
  }

  if (violations.length > 0) {
    console.error('God module violations:\n' + violations.join('\n'));
    process.exit(1);
  }
  console.log('✅ God module check OK');
}

main();