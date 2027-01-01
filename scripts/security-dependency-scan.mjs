#!/usr/bin/env node
// scripts/security-dependency-scan.mjs
//
// Repeatable dependency vulnerability scan for the Ledger app.
// Uses only Node built-ins (no new dependencies).
//
// Usage:
//   node scripts/security-dependency-scan.mjs [--write-report]
//
// Without --write-report it prints a summary to stdout.
// With --write-report it writes security/AUDIT-001-dependency-scan.md results block
// (the scan itself; the human reviews and records advisories).

import { readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const ROOT = new URL('.', import.meta.url).pathname;
const PKG_JSON = `${ROOT}/package.json`;
const CARGO_TOML = `${ROOT}/src-tauri/Cargo.toml`;
const CARGO_LOCK = `${ROOT}/src-tauri/Cargo.lock`;
const PNPMLOCK = `${ROOT}/pnpm-lock.yaml`;

function readJSON(path) {
  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch {
    return null;
  }
}

function run(cmd, args) {
  try {
    const out = execFileSync(cmd, args, { encoding: 'utf8', maxBuffer: 10 * 1024 * 1024 });
    return { ok: true, stdout: out };
  } catch (err) {
    return { ok: false, stdout: String(err.stdout || ''), stderr: String(err.stderr || ''), code: err.code };
  }
}

function depTree(pkg) {
  if (!pkg) return [];
  const deps = { ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) };
  return Object.entries(deps).map(([name, version]) => ({ name, version: String(version) }));
}

async function main() {
  const writeReport = process.argv.includes('--write-report');

  const pkg = readJSON(PKG_JSON);
  const frontendDeps = depTree(pkg);

  let cargoDeps = [];
  if (existsSync(CARGO_TOML)) {
    // Minimal TOML parse for [dependencies] names (good enough for an inventory scan).
    const toml = readFileSync(CARGO_TOML, 'utf8');
    let inDeps = false;
    for (const line of toml.split('\n')) {
      const trimmed = line.trim();
      if (trimmed === '[dependencies]') { inDeps = true; continue; }
      if (trimmed.startsWith('[') && trimmed.endsWith(']')) { inDeps = false; continue; }
      if (inDeps && trimmed && !trimmed.startsWith('#')) {
        const name = trimmed.split(/\s*=/)[0].trim();
        if (name) cargoDeps.push({ name, version: '(see Cargo.lock)' });
      }
    }
  }

  console.log('=== Ledger dependency scan ===');
  console.log(`Frontend deps: ${frontendDeps.length}`);
  for (const d of frontendDeps) console.log(`  npm  ${d.name}@${d.version}`);
  console.log(`Backend deps: ${cargoDeps.length}`);
  for (const d of cargoDeps) console.log(`  cargo ${d.name}`);

  // Run pnpm audit if lockfile present.
  if (existsSync(PNPMLOCK)) {
    console.log('\n--- pnpm audit ---');
    const res = run('pnpm', ['audit']);
    console.log(res.ok ? res.stdout : `pnpm audit failed (code ${res.code}): ${res.stderr || res.stdout}`);
  } else {
    console.log('\n--- pnpm audit skipped (no pnpm-lock.yaml) ---');
  }

  // Run cargo audit if Cargo.lock present and cargo-audit available.
  if (existsSync(CARGO_LOCK)) {
    console.log('\n--- cargo audit ---');
    const res = run('cargo', ['audit']);
    console.log(res.ok ? res.stdout : `cargo audit failed (code ${res.code}): ${res.stderr || res.stdout}`);
  } else {
    console.log('\n--- cargo audit skipped (no Cargo.lock) ---');
  }

  if (writeReport) {
    console.log('\n--write-report noted: human must record advisories into security/AUDIT-001-dependency-scan.md');
  }
}

main().catch((err) => {
  console.error('scan error:', err);
  process.exit(1);
});
