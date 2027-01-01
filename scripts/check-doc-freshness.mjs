import { readFileSync } from 'node:fs';
import { walkFiles } from './_walk.mjs';
import { config } from '../config.mjs';

const STALE_DAYS_MS = config.thresholds.docStaleDays * 24 * 60 * 60 * 1000;

async function main() {
  const docFiles = walkFiles('docs/MAP.md').concat(
    walkFiles('docs/CONVENTIONS.md'),
    walkFiles('docs/TESTING.md'),
    walkFiles('docs/DECISIONS.md'),
    walkFiles('docs/LESSONS.md'),
    walkFiles('docs/PROJECT.md'),
    walkFiles('docs/GLOSSARY.md'),
    walkFiles('docs/STATE.md')
  ).filter((v, i, a) => a.indexOf(v) === i);

  const stale = [];
  const staleCutoff = Date.now() - STALE_DAYS_MS;

  for (const file of docFiles) {
    const content = readFileSync(file, 'utf-8');
    const headerMatch = content.match(/Last updated: (\d{4}-\d{2}-\d{2})/);
    if (!headerMatch) continue;

    const updatedMs = new Date(headerMatch[1]).getTime();
    if (isNaN(updatedMs)) continue;

    if (updatedMs < staleCutoff) {
      const daysAgo = Math.floor((Date.now() - updatedMs) / THIRTY_DAYS_MS * 30);
      stale.push(`${file}: Last updated ${headerMatch[1]} (~${daysAgo} days ago)`);
    }
  }

  if (stale.length > 0) {
    console.warn('⚠️  Stale documentation (review needed):\n' + stale.join('\n'));
    process.exit(0);
  } else {
    console.log('✅ Documentation freshness OK');
  }
}

main();