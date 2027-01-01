# TESTING.md — Test Map, Commands, and Verification

> Read at session start, and again in Phase 4. Fill every section at setup. If a
> section does not apply, write "N/A — <reason>" rather than deleting it.
>
> **Last audited:** 2026-12-23 · session `S-088` · commit `44508c6`

---

## 1. The verify command

This is the single command that proves the code is not broken. It is referenced in
`AGENTS.md`, `PROJECT.md`, `CONVENTIONS.md`, and every session's acceptance criteria.
There must be exactly one.

```bash
npm run verify:full
```

**Standard definition (this project):**

```bash
cargo fmt --check && cargo clippy -- -D warnings && cargo test &&
  npm run build && npm run check:architecture
```

**Architecture/Compliance checks (add to your package.json scripts):**

| Check              | Script                         | Purpose                                           | Fails On                           |
| ------------------ | ------------------------------ | ------------------------------------------------- | ---------------------------------- |
| Layer dependencies | `pnpm run lint:layers`         | Domain←App, App←Infra, Pres←Domain imports        | Forbidden cross-layer imports      |
| Module registry    | `pnpm run check:modules`       | Every `src/` module has `MAP.md` L1 entry         | Missing registry entries           |
| God modules        | `pnpm run check:god-modules`   | File length ≤300 lines, exports ≤5                | Oversized files / too many exports |
| Doc freshness      | `pnpm run check:doc-freshness` | Headers ≤30 days on active code                   | Stale documentation                |
| Web research trace | `pnpm run check:research`      | RECON.md §7 populated if triggers fired           | Missing research records           |
| Session compliance | `pnpm run check:session`       | 3+ commits, session-ID prefixed, RECON self-check | Workflow violations                |

Rules:

- **It must be runnable locally in one command.** No "first start docker, then…".
- **It must be deterministic.** No network calls, no real third-party APIs.
- **It must fail on any of:** lint warning, type error, test failure, build failure, architecture check failure.
- **It must be the same command CI runs.** If CI runs extra steps, they belong here.
- **Green is required to advance past Phase 3.** A red verify command blocks the session.
- **The agent must paste the final lines of its output** into the verify table as evidence. See `LESSONS.md` L-004.

### Component commands

| Purpose                  | Command                               |
| ------------------------ | ------------------------------------- |
| Lint                     | `pnpm run lint`                       |
| Type-check               | `pnpm run typecheck` (`tsc --noEmit`) |
| Unit tests               | `pnpm run test:unit`                  |
| Integration tests        | `pnpm run test:integration`           |
| E2E tests                | `pnpm run test:e2e`                   |
| Full test suite          | `pnpm run test`                       |
| Build                    | `pnpm run build`                      |
| Coverage                 | `pnpm run test:coverage`              |
| Single test file         | `pnpm run test:unit -- <path>`        |
| Single test by name      | `pnpm run test:unit -- -t "<name>"`   |
| Layer lint               | `pnpm run lint:layers`                |
| Module registry check    | `pnpm run check:modules`              |
| God module check         | `pnpm run check:god-modules`          |
| Doc freshness check      | `pnpm run check:doc-freshness`        |
| Research trace check     | `pnpm run check:research`             |
| Session compliance check | `pnpm run check:session`              |

> Add or remove rows to match your `package.json` scripts exactly. If a command in this table does not exist, the agent will invent one and fail.

---

## 2. Test layers

What each layer is for, and what belongs in it. Keep the boundaries sharp — this is
where most test suites rot.

| Layer           | Purpose                                               | Speed target  | Location                 | Count target        |
| --------------- | ----------------------------------------------------- | ------------- | ------------------------ | ------------------- |
| **Unit**        | Pure logic, one module, no I/O                        | < 10 ms each  | colocated `*.test.ts(x)` | many                |
| **Integration** | One module against a real dependency (DB, filesystem) | < 500 ms each | `tests/integration/`     | a few               |
| **E2E**         | One user flow, real browser, real app                 | < 30 s each   | `tests/e2e/`             | very few            |
| **Contract**    | External API shape matches what we expect             | < 200 ms each | `tests/contract/`        | one per integration |

Rules:

- **Do not write an integration test for what a unit test can cover.** Faster and less brittle.
- **Do not write an E2E test for what an integration test can cover.** E2E is for critical flows only.
- **If a test at a higher layer is flaky, move the assertion down a layer** rather than retrying.

---

## 3. Test map — which test covers which module

This mirrors `docs/MAP.md` § L4. Keep them in sync: if you add a row here, add the corresponding row there during audit.

| Module (path)                                                                                      | Unit                                                                                                                                                 | Integration                                                                                                | E2E                          | Notes                                                 |
| -------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- | ---------------------------- | ----------------------------------------------------- |
| `src/server/auth/`                                                                                 | `*.test.ts`                                                                                                                                          | `tests/integration/auth.test.ts`                                                                           | `tests/e2e/login.spec.ts`    | Refresh race untested — see § 8                       |
| `src/server/users/`                                                                                | `*.test.ts`                                                                                                                                          | `tests/integration/users.test.ts`                                                                          | —                            |                                                       |
| `src/server/invoices/`                                                                             | `*.test.ts`                                                                                                                                          | `tests/integration/invoices.test.ts`                                                                       | `tests/e2e/invoices.spec.ts` | PDF snapshot test                                     |
| `src/server/integrations/stripe/`                                                                  | mocked                                                                                                                                               | `tests/integration/stripe.test.ts`                                                                         | —                            | Webhook signature check untested — see § 8            |
| `src/db/queries/`                                                                                  | —                                                                                                                                                    | `tests/integration/queries.test.ts`                                                                        | —                            | Runs against a seeded test DB                         |
| `src/lib/`                                                                                         | `*.test.ts`                                                                                                                                          | —                                                                                                          | —                            | Pure functions only                                   |
| `src/components/`                                                                                  | `*.test.tsx`                                                                                                                                         | —                                                                                                          | —                            | RTL; no snapshot tests                                |
| `src/app/` (routes)                                                                                | —                                                                                                                                                    | —                                                                                                          | `tests/e2e/*.spec.ts`        | Route-level behavior tested in E2E                    |
| `src-tauri/src/domain/document.rs` / `application/document.rs` / `infrastructure/document_repo.rs` | domain validation + use-case tests (`cargo test`), including metadata-only, full replacement, partial-file rejection, and empty-description clearing | repo round-trip/list/update/delete tests; replacement fixture keeps `size_bytes` and `data_url` consistent | —                            | 5 MiB/MIME allowlist; base64/size consistency; no OCR |
| `src/components/documents/DocumentsEditDialog.tsx`                                                 | `DocumentsEditDialog.test.tsx` (5 tests: prefill/metadata-only, full replacement payload, invalid file block, empty title, server error)             | —                                                                                                          | —                            | Uses mock `onSave`; file read via jsdom `FileReader`  |

> During recon, the agent uses this table (and `MAP.md` L4) to answer: _"for the files I am about to change, which test do I run first to confirm they were green before my change?"_

---

## 4. Environments and setup

### Local

```bash
# One-time
cp .env.example .env
<install command>          # e.g. pnpm install
<db setup command>         # e.g. pnpm run db:reset

# Every session
<VERIFY_CMD>
```

### CI

| Job            | Command                       | On failure   |
| -------------- | ----------------------------- | ------------ |
| `lint`         | `pnpm run lint`               | blocks merge |
| `typecheck`    | `pnpm run typecheck`          | blocks merge |
| `unit`         | `pnpm run test:unit`          | blocks merge |
| `integration`  | `pnpm run test:integration`   | blocks merge |
| `e2e`          | `pnpm run test:e2e`           | blocks merge |
| `build`        | `pnpm run build`              | blocks merge |
| `architecture` | `pnpm run check:architecture` | blocks merge |

> If CI runs a step that `<VERIFY_CMD>` does not, add it to `<VERIFY_CMD>`. The agent must be able to reproduce CI locally in one command.

### Test database

| Item                | Value                                         |
| ------------------- | --------------------------------------------- |
| Engine              | Postgres 16                                   |
| Local setup         | `docker compose up -d db` or managed instance |
| Test DB URL env var | `DATABASE_URL_TEST`                           |
| Migration command   | `pnpm run db:migrate:test`                    |
| Seed command        | `pnpm run db:seed:test`                       |
| Reset command       | `pnpm run db:reset:test`                      |

Rules:

- **Tests never touch the development database.** They use `DATABASE_URL_TEST`.
- **Each test run starts from a known state.** Either reset-and-migrate, or transaction-rollback per test. Pick one and document it.
- **Test data is created by the test, not by a shared fixture** unless the fixture is read-only.

---

## 5. Fixtures and factories

Where test data comes from. Ambiguity here produces tests that pass in isolation and fail in a suite.

| Kind              | Location           | Rules                                                     |
| ----------------- | ------------------ | --------------------------------------------------------- |
| Factories         | `tests/factories/` | Build objects with sane defaults; every field overridable |
| Fixtures (static) | `tests/fixtures/`  | Read-only; never mutated by a test                        |
| Seed data (DB)    | `tests/seeds/`     | Inserted once per suite; read-only                        |
| Mocks (external)  | `tests/mocks/`     | One per integration module; shape matches the real API    |

Rules:

- **A test never depends on data another test created.**
- **A factory call is the only way to build a test object.** No inline literals over ~5 lines.
- **Mocks live at the `integrations/` boundary**, never deeper. If a mock is inside a service, the boundary is wrong.
- **A mocked response is a real captured response**, trimmed to what the test needs, not invented. If you cannot capture one, say so in a comment.

---

## 6. Coverage policy

Coverage is a **signal**, not a target. Do not chase a number.

| Area              | Line coverage floor    | Why                                       |
| ----------------- | ---------------------- | ----------------------------------------- |
| `src/server/`     | 80%                    | Business logic; regressions are expensive |
| `src/lib/`        | 90%                    | Pure functions; cheap to test             |
| `src/components/` | 60%                    | UI behavior; snapshot value is low        |
| `src/app/`        | measured, not enforced | Route glue; E2E covers the critical paths |

Rules:

- **Coverage floor is enforced in CI.** Dropping below the floor blocks merge.
- **Coverage is never the reason to write a test.** If a line is untestable, that is a design smell — fix the design or exclude the line with a comment and a reason.
- **A decrease in coverage in a changed file is a red flag in review.** Either add a test or justify why not in the PR.

---

## 7. Flaky tests

A flaky test is worse than no test: it trains everyone to ignore red.

### Policy

- **A flaky test is fixed or deleted, never retried.** Retries hide the flake.
- **A flaky test is quarantined within one session.** Move it to `tests/quarantine/` (excluded from `<VERIFY_CMD>`) and add an entry below. Fix it in the next session or delete it.
- **The quarantine list is reviewed at every session close.** If it grows, something is wrong with the suite, not with the tests.

### Known flaky tests

| Test | First seen | Reason | Status | Owner |
| ---- | ---------- | ------ | ------ | ----- |
|      |            |        |        |       |

> Empty is the healthy state. If this table has entries older than a week, the suite is in trouble.

---

## 8. Known coverage gaps

Tests that do **not** exist and should, ranked by risk. This is the most valuable section for the next agent — it tells it what to be careful around.

| Gap                                                                           | Risk                                                  | Workaround                        | Ticket |
| ----------------------------------------------------------------------------- | ----------------------------------------------------- | --------------------------------- | ------ |
| `src/server/auth/refresh.ts` — no integration test                            | High — concurrent refresh can produce a stale session | Manual check on every auth change | —      |
| `src/server/integrations/stripe/webhook.ts` — signature verification untested | High — a broken check is a replay vulnerability       | Manual test against Stripe CLI    | —      |
| `src/server/invoices/pdf.ts` — snapshot only                                  | Medium — font rendering regressions invisible to CI   | Visual check on release           | —      |

Rules:

- **Every gap names a workaround.** "No test" is not enough — the next agent needs to know how to check the behavior manually.
- **Closing a gap is a candidate task for `SESSION.md`.** List it in the proposed next-session tasks in `HANDOFF.md`.
- **Do not silently delete a gap row.** Either close the gap (add the test) or update the row.

---

## 9. Writing a test (checklist)

Before you commit a test, confirm:

- [ ] **Name reads as a sentence:** `it('rejects an empty invoice line', …)`, not `it('works', …)`.
- [ ] **One behavior per test.** If the name has "and", split it.
- [ ] **Arrange / Act / Assert** are visually separated by blank lines.
- [ ] **No network calls.** Mocks at the `integrations/` boundary.
- [ ] **No dependence on another test.** Sets up its own data via a factory.
- [ ] **No snapshot** unless the output is generated (PDF, email).
- [ ] **No `sleep`.** Use `await waitFor(...)` or deterministic timing.
- [ ] **No shared mutable state.** Fresh DB state or transaction rollback.
- [ ] **Regression tests reference the bug:** `// regression: L-002` or the issue URL.
- [ ] **Runs in `< 500 ms`** (unit) or **`< 5 s`** (integration). If not, it belongs in a higher layer.

---

## 10. Manual verification (when tests cannot cover it)

Some behaviors are not testable without disproportionate cost: visual layout, third-party webhook delivery, email rendering, OAuth round-trips.

For these, define a **manual check** here, and require the agent to record in the verify table that the human performed it.

| Behavior             | How to check manually                                                                | When                 |
| -------------------- | ------------------------------------------------------------------------------------ | -------------------- |
| Login redirect       | Start dev server, submit login form, confirm redirect to `/dashboard`                | Every auth change    |
| Stripe webhook       | `stripe listen --forward-to localhost:3000/api/webhooks/stripe`, send `invoice.paid` | Every webhook change |
| Invoice PDF layout   | Generate an invoice with 10 lines and a long client name; open the PDF               | Every PDF change     |
| Password reset email | Trigger reset; open email in a real client; confirm link works                       | Every email change   |

Rules:

- **Every manual check names the exact steps.** "Check it looks right" is not a check.
- **The agent cannot claim a manual check passed.** Only the human can. The agent writes `⏭ deferred — manual check pending human` and the human marks it.
- **If a manual check becomes frequent, automate it.** A check done in every session is a test waiting to be written.

---

## 11. Mechanical check scripts (reference implementations)

These scripts implement the architecture/compliance checks in §1. Add them to `scripts/` and wire into `package.json`.

They are zero-dependency Node `.mjs` scripts — runnable with `node` on any Node 22+ system
without `tsx`, `glob`, or `date-fns` installed. The scripts use built-in `node:fs`, `node:path`,
and a bundled recursive `walk` helper (`scripts/_walk.mjs`).

### 11.1 `scripts/check-layers.mjs` — Layer dependency enforcement

```mjs
import { readFileSync } from 'node:fs';
import { walkFiles } from './_walk.mjs';

const LAYER_ORDER = ['domain', 'application', 'infrastructure', 'presentation'];

const LAYER_PATHS = {
  domain: ['src/domain/'],
  application: ['src/application/'],
  infrastructure: ['src/infrastructure/', 'src/server/integrations/', 'src/db/'],
  presentation: ['src/app/', 'src/server/api/', 'src/components/', 'src/middleware/'],
};

function getLayer(filePath) {
  for (const [layer, paths] of Object.entries(LAYER_PATHS)) {
    if (paths.some(p => filePath.startsWith(p))) return layer;
  }
  return null;
}

function checkFile(filePath) {
  const content = readFileSync(filePath, 'utf-8');
  const errors = [];
  const currentLayer = getLayer(filePath);
  if (!currentLayer) return errors;

  const importRegex = /import\s+[^'""]*?from\s+['"]([^'""]+)['"]|import\s+['"]([^'""]+)['"]/g;
  let match;
  while ((match = importRegex.exec(content)) !== null) {
    const importPath = match[1] || match[2];
    const resolved = importPath.replace(/^@\//, 'src/').replace(/^(\.\.?\/)+/, '');
    const importedLayer = getLayer(resolved);
    if (!importedLayer) continue;

    const currentIdx = LAYER_ORDER.indexOf(currentLayer);
    const importedIdx = LAYER_ORDER.indexOf(importedLayer);

    // Forbidden: importing from outer layer (higher index) into inner layer (lower index)
    // Domain(0) ← Application(1) ← Infrastructure(2) ← Presentation(3)
    if (importedIdx > currentIdx) {
      errors.push(
        `${filePath}: Forbidden import from ${importedLayer} (${importPath}) into ${currentLayer}`
      );
    }
    // Special: Presentation must not import Domain directly
    if (currentLayer === 'presentation' && importedLayer === 'domain') {
      errors.push(`${filePath}: Presentation cannot import Domain directly (${importPath})`);
    }
  }
  return errors;
}

async function main() {
  const files = walkFiles('src');
  let allErrors = [];
  for (const file of files) {
    allErrors = allErrors.concat(checkFile(file));
  }
  if (allErrors.length > 0) {
    console.error('Layer dependency violations:\n' + allErrors.join('\n'));
    process.exit(1);
  }
  console.log('✅ Layer dependencies OK');
}

main();
```

### 11.2 `scripts/check-modules.mjs` — Module registry sync

```mjs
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

  // Extract module paths from L1 table
  const registeredPaths = [...l1Match[1].matchAll(/\| `[^|]+` \| (`[^`]+`) \|/g)].map(m =>
    m[1].replace(/`/g, '')
  );

  // List source module directories from src/
  const srcDirs = [
    ...new Set(
      walkFiles('src')
        .map(f => {
          const parts = f.split('/');
          return parts.length > 1 ? parts[0] + '/' : null;
        })
        .filter(Boolean)
    ),
  ];

  const missing = [];
  for (const dir of srcDirs) {
    if (!registeredPaths.some(p => p.includes(dir))) {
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
```

### 11.3 `scripts/check-god-modules.mjs` — God module detection

```mjs
import { readFileSync } from 'node:fs';
import { walkFiles } from './_walk.mjs';

const MAX_LINES = 300;
const MAX_EXPORTS = 5;

async function main() {
  const files = walkFiles('src');
  const violations = [];

  for (const file of files) {
    const content = readFileSync(file, 'utf-8');
    const lines = content.split('\n').length;

    // Count named exports
    const exportMatches =
      content.match(/^export\s+(const|function|class|interface|type)\s+\w+/gm) || [];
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
```

### 11.4 `scripts/check-doc-freshness.mjs` — Documentation freshness

```mjs
import { readFileSync } from 'node:fs';
import { walkFiles } from './_walk.mjs';

const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

async function main() {
  const docFiles = [
    'docs/MAP.md',
    'docs/CONVENTIONS.md',
    'docs/TESTING.md',
    'docs/DECISIONS.md',
    'docs/LESSONS.md',
    'docs/PROJECT.md',
    'docs/GLOSSARY.md',
    'docs/STATE.md',
  ].filter(f => {
    try {
      readFileSync(f);
      return true;
    } catch {
      return false;
    }
  });

  const stale = [];
  const thirtyDaysAgo = Date.now() - THIRTY_DAYS_MS;

  for (const file of docFiles) {
    const content = readFileSync(file, 'utf-8');
    const headerMatch = content.match(/Last updated: (\d{4}-\d{2}-\d{2})/);
    if (!headerMatch) continue;

    const updatedMs = new Date(headerMatch[1]).getTime();
    if (isNaN(updatedMs)) continue;

    if (updatedMs < thirtyDaysAgo) {
      const daysAgo = Math.round((Date.now() - updatedMs) / (24 * 60 * 60 * 1000));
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
```

### 11.5 `scripts/check-research.mjs` — Web research traceability

```mjs
import { readFileSync } from 'node:fs';
import { execSync } from 'node:child_process';

function detectTriggers(diff) {
  const triggers = [];
  if (diff.includes('package.json')) triggers.push('R1');
  if (diff.includes('src/server/integrations/') || diff.includes('integrations/'))
    triggers.push('R2');
  if (diff.includes('docs/MAP.md') || diff.includes('docs/MAP.md') || diff.includes('AGENTS.md'))
    triggers.push('R3');
  if (diff.includes('src/server/auth') || diff.includes('src/middleware')) triggers.push('R4');
  if (diff.includes('perf') || diff.includes('benchmark')) triggers.push('R5');
  if (diff.includes('package.json')) triggers.push('R6');
  if (
    diff.includes('src/db/migrations') ||
    diff.includes('src/db/schema') ||
    diff.includes('migrations/')
  )
    triggers.push('R7');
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
  console.log('✅ Web research traceability OK');
}

main();
```

### 11.6 `scripts/check-session.mjs` — Session compliance

```mjs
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

  // Detect template state: RECON.md has placeholder IDs (kit repo itself, not a real session)
  let reconContent;
  try {
    reconContent = readFileSync('sessions/RECON.md', 'utf-8');
  } catch {
    warnings.push('sessions/RECON.md not found — skipping self-check');
    reconContent = '';
  }

  const isTemplate = /<S-\w+>|<YYYY-MM-DD>|<hash>/.test(reconContent);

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
    const nonPrefixed = allCommits.split('\n').filter(l => l && !l.match(/^[a-f0-9]+\s+S-\d{3}:/));
    if (nonPrefixed.length > 0) {
      errors.push('Commits without session ID prefix:\n' + nonPrefixed.join('\n'));
    }
  }

  // 3. RECON.md self-check complete (skip strict check for template files)
  if (reconContent) {
    if (isTemplate) {
      warnings.push(
        'RECON.md appears to be a template (placeholders present) — self-check lenient'
      );
    } else {
      const selfCheck = reconContent.match(/## 11\. Recon self-check([\s\S]*?)(?=## \d|$)/);
      if (selfCheck) {
        const unchecked = selfCheck[1].match(/\[ \]/g);
        if (unchecked && unchecked.length > 0) {
          errors.push(`${unchecked.length} RECON self-check items unchecked`);
        }
      }
    }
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
```

### 11.7 `scripts/check-architecture.mjs` — Master check runner

```mjs
import { execSync } from 'node:child_process';

const checks = [
  { name: 'check-layers', file: 'check-layers.mjs' },
  { name: 'check-modules', file: 'check-modules.mjs' },
  { name: 'check-god-modules', file: 'check-god-modules.mjs' },
  { name: 'check-doc-freshness', file: 'check-doc-freshness.mjs' },
  { name: 'check-research', file: 'check-research.mjs' },
  { name: 'check-session', file: 'check-session.mjs' },
];

for (const check of checks) {
  try {
    execSync(`node scripts/${check.file}`, { stdio: 'inherit' });
  } catch {
    console.error(`\n❌ ${check.name} failed`);
    process.exit(1);
  }
}

console.log('\n✅ All architecture/compliance checks passed');
```

### 11.8 `scripts/_walk.mjs` — Shared zero-dependency file walker

```mjs
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const IGNORED_DIRS = ['node_modules', '.git', 'dist', 'build', 'coverage', '.next'];

function walk(dir, out = []) {
  let entries;
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return out;
  }
  for (const entry of entries) {
    if (entry.isDirectory()) {
      if (IGNORED_DIRS.includes(entry.name)) continue;
      walk(join(dir, entry.name), out);
    } else if (entry.isFile()) {
      out.push(join(dir, entry.name));
    }
  }
  return out;
}

function toRel(filePath) {
  return relative(process.cwd(), filePath).split('\\').join('/');
}

export function walkFiles(root) {
  return walk(root)
    .map(toRel)
    .filter(f => /\.(ts|tsx|js|jsx|mjs|cjs|md|mdx)$/.test(f));
}

export function isFile(p) {
  try {
    return readFileSync(p, 'utf-8');
  } catch {
    return null;
  }
}
```

> **Wiring:** add the `scripts` block shown below to your `package.json`. `check:architecture` is the master runner and is called from `<VERIFY_CMD>`.
>
> ```json
> "scripts": {
>   "lint:layers": "node scripts/check-layers.mjs",
>   "check:modules": "node scripts/check-modules.mjs",
>   "check:god-modules": "node scripts/check-god-modules.mjs",
>   "check:doc-freshness": "node scripts/check-doc-freshness.mjs",
>   "check:research": "node scripts/check-research.mjs",
>   "check:session": "node scripts/check-session.mjs",
>   "check:architecture": "node scripts/check-architecture.mjs"
> }
> ```

---

## 12. How to extend this file

Add or edit a section only when:

1. **A new test layer or command exists** — add it to § 1 and § 3.
2. **A coverage gap is discovered or closed** — update § 8.
3. **A test becomes flaky** — add to § 7.
4. **A manual check is added** — add to § 10.
5. **A new mechanical check is added** — add to § 11 and update the verify command.

During audit (Phase 5), if any of the above changed in the diff, update this file **in targeted sections only** — same rule as `MAP.md` (`LESSONS.md` L-006). Then check that `docs/MAP.md` § L4 still agrees with § 3 of this file.
