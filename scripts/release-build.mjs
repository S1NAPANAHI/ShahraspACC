// scripts/release-build.mjs
// Build release artifacts: frontend + Tauri Windows installer (.msi + .exe).
//
// Usage: node scripts/release-build.mjs
//
// Requires: pnpm, cargo, tauri-cli.
// Code signing: set TAURI_CODESIGN_CERTIFICATE_THUMBPRINT and TAURI_CODESIGN_PASSWORD env vars.
// No signing keys are committed or referenced here.

import { execSync } from 'node:child_process';

function run(cmd) {
  console.log(`$ ${cmd}`);
  execSync(cmd, { stdio: 'inherit' });
}

async function main() {
  run('pnpm install --frozen-lockfile');
  run('pnpm run build');
  run('cd src-tauri && cargo tauri build && cd ..');

  console.log('\n=== Build complete ===');
  console.log('  MSI: src-tauri/target/release/bundle/msi/*.msi');
  console.log('  EXE: src-tauri/target/release/bundle/nsis/*.exe');
  console.log('\nNext: run scripts/release-publish.mjs <version> to create a draft release.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
