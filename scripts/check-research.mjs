import { readFileSync } from 'node:fs';
import { execSync } from 'node:child_process';

function detectTriggers(diff) {
  const triggers = [];
  if (diff.includes('package.json')) triggers.push('R1');
  if (diff.includes('src/server/integrations/') || diff.includes('integrations/')) triggers.push('R2');
  if (diff.includes('docs/MAP.md') || diff.includes('docs/MAP.md') || diff.includes('AGENTS.md')) triggers.push('R3');
  if (diff.includes('src/server/auth') || diff.includes('src/middleware')) triggers.push('R4');
  if (diff.includes('perf') || diff.includes('benchmark')) triggers.push('R5');
  if (diff.includes('package.json')) triggers.push('R6');
  if (diff.includes('src/db/migrations') || diff.includes('src/db/schema') || diff.includes('migrations/')) triggers.push('R7');
  return [...new Set(triggers)];
}

function gitSafe(command) {
  try {
    return execSync(command, { encoding: 'utf-8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return null;
  }
}

async function main() {
  let reconContent;
  try {
    reconContent = readFileSync('sessions/RECON.md', 'utf-8');
  } catch {
    console.error('FAIL: sessions/RECON.md not found');
    process.exit(1);
  }

  const researchSection = reconContent.match(/## 7\. Web Research Performed([\s\S]*?)(?=## \d|$)/);
  const hasResearch =
    researchSection &&
    researchSection[1] &&
    researchSection[1].includes('| R') &&
    !researchSection[1].includes('None');

  const diff = gitSafe('git diff HEAD~1 --name-only') || '';
  const triggersDetected = detectTriggers(diff);

  if (triggersDetected.length > 0 && !hasResearch) {
    console.error('FAIL: Web research triggers detected but RECON.md §7 empty or incomplete');
    console.error('Triggers:', triggersDetected.join(', '));
    process.exit(1);
  }
  // researchRequired frontmatter check
  try {
    const sessionContent = readFileSync('sessions/SESSION.md', 'utf-8');
    const m = sessionContent.match(/researchRequired:\s*\[([^\]]*)\]/);
    if (m) {
      const required = m[1].split(',').map(x=>x.trim()).filter(Boolean);
      const recon = readFileSync('sessions/RECON.md', 'utf-8');
      const missing = required.filter(r => !recon.includes(r));
      if (missing.length > 0) {
        console.error('FAIL: researchRequired triggers missing from RECON: ' + missing.join(', '));
        process.exit(1);
      }
    }
  } catch {}

  console.log('✅ Web research traceability OK');
}

main();