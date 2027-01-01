#!/usr/bin/env node
// scripts/security-capability-gate.mjs
//
// Repeatable Tauri v2 capability gating review for the Ledger app.
// Uses only Node built-ins (no new dependencies).
//
// Reads src-tauri/capabilities/ledger.json and src-tauri/tauri.conf.json and reports
// least-privilege compliance plus CSP/security-config findings.
// Nothing is modified; output is a report for the backend/PM side.

import { readFileSync, existsSync } from 'node:fs';

const ROOT = new URL('.', import.meta.url).pathname;
const CAP_PATH = `${ROOT}/src-tauri/capabilities/ledger.json`;
const CONF_PATH = `${ROOT}/src-tauri/tauri.conf.json`;

function readJSON(path) {
  if (!existsSync(path)) return { ok: false, path, reason: 'missing' };
  try {
    return { ok: true, path, data: JSON.parse(readFileSync(path, 'utf8')) };
  } catch (err) {
    return { ok: false, path, reason: err.message };
  }
}

function main() {
  console.log('=== Tauri v2 capability gating review ===\n');

  const cap = readJSON(CAP_PATH);
  const conf = readJSON(CONF_PATH);

  // --- Capabilities ---
  console.log(`-- ${cap.path} --`);
  if (!cap.ok) {
    console.log(`  MISSING or unreadable: ${cap.reason}`);
  } else {
    const c = cap.data;
    console.log(`  identifier: ${c.identifier}`);
    console.log(`  description: ${c.description}`);
    console.log(`  windows: ${JSON.stringify(c.windows)}`);
    console.log(`  permissions: ${JSON.stringify(c.permissions)}`);

    const broad = c.permissions.filter((p) =>
      p.startsWith('fs:') || p.startsWith('shell:') || p.startsWith('dialog:') || p.startsWith('security:')
    );
    if (broad.length) {
      console.log(`  WARN: broad permissions present: ${JSON.stringify(broad)}`);
    } else {
      console.log('  OK: no fs:/shell:/dialog:/security: permissions (least privilege)');
    }
    const hasCoreDefault = c.permissions.includes('core:default');
    console.log(`  ${hasCoreDefault ? 'OK' : 'WARN'}: core:default ${hasCoreDefault ? 'present' : 'absent'}`);
  }

  // --- tauri.conf.json security ---
  console.log(`\n-- ${conf.path} --`);
  if (!conf.ok) {
    console.log(`  MISSING or unreadable: ${conf.reason}`);
  } else {
    const sec = conf.data.app?.security ?? {};
    const csp = sec.csp;
    console.log(`  app.security.csp: ${JSON.stringify(csp)}`);
    if (csp === null || csp === undefined || csp === false) {
      console.log('  FAIL: no explicit Content Security Policy (csp null/unset) — XSS surface not bounded');
    } else {
      console.log('  OK: explicit CSP configured');
    }
    console.log(`  app.security.freezePrototype: ${JSON.stringify(sec.freezePrototype)} (default false)`);
    console.log(`  app.security.dangerousDisableAssetCspModification: ${JSON.stringify(sec.dangerousDisableAssetCspModification)} (default false)`);
    console.log(`  app.security.assetProtocol.enable: ${JSON.stringify(sec.assetProtocol?.enable)} (default false)`);
    console.log(`  app.security.capabilities set: ${Array.isArray(sec.capabilities) ? 'yes (explicit allowlist)' : 'no (auto-load all capability files)'}`);
    const headers = sec.headers ?? {};
    console.log(`  app.security.headers: ${JSON.stringify(headers)}`);
  }

  console.log('\n--- Recommendations ---');
  console.log('1. Set an explicit strict app.security.csp in tauri.conf.json (hand to backend/PM).');
  console.log('2. Keep capabilities minimal; never add fs:/shell: without a DECISIONS.md entry.');
  console.log('3. Consider app.security.freezePrototype = true after prototype testing.');
  console.log('4. Consider app.security.headers (COOP/COEP/X-Content-Type-Options).');
}

main();