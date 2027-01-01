import { readFileSync } from 'node:fs';
import { execSync } from 'node:child_process';

function gitSafe(command) {
  try {
    return execSync(command, { encoding: 'utf-8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return null;
  }
}

async function main() {
  const errors = [];
  const warnings = [];

  // Detect template state: the kit's own sessions/ files are example-filled templates.
  // Strictness applies only to real sessions (SESSION.md has a real S-NNN ID and no {{...}} tokens).
  let sessionContent = '';
  try { sessionContent = readFileSync('sessions/SESSION.md', 'utf-8'); } catch {}
  let reconContent = '';
  try { reconContent = readFileSync('sessions/RECON.md', 'utf-8'); } catch {
    warnings.push('sessions/RECON.md not found — skipping self-check');
  }

  // 1. Three commits minimum
  const recentCommits = gitSafe('git log --oneline HEAD~3..HEAD');
  if (recentCommits === null) {
    warnings.push('Not a git repository — skipping commit count check');
  } else {
    const commits = recentCommits.split('\n').filter(Boolean);
    if (commits.length < 3) {
      errors.push(`Only ${commits.length} commits in last 3 (need 3: recon, implement, audit)`);
    }
  }

  // 2. All commits session-prefixed
  const allCommits = gitSafe('git log --oneline -10');
  if (allCommits === null) {
    warnings.push('Not a git repository — skipping commit prefix check');
  } else {
    const nonPrefixed = allCommits.split('\n').filter((l) => l && !l.match(/^[a-f0-9]+\s+S-\d{3}:/));
    if (nonPrefixed.length > 0) {
      errors.push('Commits without session ID prefix:\n' + nonPrefixed.join('\n'));
    }
  }

  // 3. RECON.md self-check complete
  // Only enforce strictness when this looks like a real session (real S-NNN ID present).
  // The kit's own sessions/ files are templates with {{...}} tokens — treat leniently.
  const isGitRepo = gitSafe('git rev-parse --is-inside-work-tree') === 'true';
  const isRealSession = isGitRepo && /S-\d{3}/.test(sessionContent) && !/\{\{/g.test(sessionContent);
  if (reconContent && isRealSession) {
    const selfCheck = reconContent.match(/## 11\. Recon self-check([\s\S]*?)(?=## \d|$)/);
    if (selfCheck) {
      const unchecked = selfCheck[1].match(/\[ \]/g);
      if (unchecked && unchecked.length > 0) {
        errors.push(`${unchecked.length} RECON self-check items unchecked`);
      }
    }
    if (/<S-\w+>|<YYYY-MM-DD>|<hash>/.test(reconContent)) {
      errors.push('RECON.md contains unresolved placeholders');
    }
  } else if (reconContent && /\{\{SESSION_ID\}\}/.test(reconContent)) {
    warnings.push('sessions/RECON.md appears to be a kit template — session self-check lenient');
  }

  if (warnings.length > 0) {
    console.warn('⚠️  Warnings:\n' + warnings.join('\n'));
  }

  if (errors.length > 0) {
    console.error('Session compliance failures:\n' + errors.join('\n\n'));
    process.exit(1);
  }
  console.log('✅ Session compliance OK');
}

main();