import { execSync } from 'node:child_process';
import { appendFileSync, mkdirSync } from 'node:fs';
import { config } from '../config.mjs';

const checks = [
  { name: 'session-compliance', script: 'check-session.mjs', weight: config.scoring.weights.commits + config.scoring.weights.prefix + config.scoring.weights.recon },
  { name: 'research', script: 'check-research.mjs', weight: config.scoring.weights.research },
  { name: 'architecture', script: 'check-layers.mjs', weight: config.scoring.weights.architecture },
];

let score = 0;
let maxScore = 0;
for (const c of checks) {
  maxScore += c.weight;
  try {
    execSync(`node scripts/${c.script}`, { stdio: 'inherit' });
    score += c.weight;
  } catch {
    console.error(`\n❌ ${c.name} failed`);
  }
}
mkdirSync('.compliance', { recursive: true });
appendFileSync('.compliance/history.jsonl', JSON.stringify({ score, maxScore, ts: new Date().toISOString() }) + '\n');
console.log(`\nScore: ${score}/${maxScore}`);
if (score < maxScore) process.exit(1);
console.log('\n✅ All architecture/compliance checks passed');
