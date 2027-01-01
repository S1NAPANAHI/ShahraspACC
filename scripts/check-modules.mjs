import { readFileSync } from 'node:fs';
import { walkFiles } from './_walk.mjs';

async function main() {
  let mapContent;
  try {
    mapContent = readFileSync('docs/MAP.md', 'utf-8');
  } catch {
    console.error('FAIL: docs/MAP.md not found');
    process.exit(1);
  }

  const l1Match = mapContent.match(/## L1 — Module Registry([\s\S]*?)(?=## L)/);
  if (!l1Match) {
    console.error('FAIL: MAP.md L1 section not found');
    process.exit(1);
  }

  const registeredPaths = [...l1Match[1].matchAll(/\| `[^|]+` \| (`[^`]+`) \|/g)].map(
    (m) => m[1].replace(/`/g, '')
  );

  const srcDirs = walkFiles('src').map((f) => {
    const parts = f.split('/');
    return parts.length > 1 ? parts[0] + '/' : null;
  }).filter(Boolean);

  const missing = [];
  for (const dir of [...new Set(srcDirs)]) {
    if (dir === 'src/') continue;
    if (!registeredPaths.some((p) => p.includes(dir))) {
      missing.push(dir);
    }
  }

  if (missing.length > 0) {
    console.error('Missing from docs/MAP.md L1 Module Registry:\n' + missing.join('\n'));
    process.exit(1);
  }
  console.log('✅ Module registry sync OK');
}

main();