// scripts/release-prepare.mjs
// Prepare a release: validate git state, bump version in package.json and src-tauri/Cargo.toml.
//
// Usage: node scripts/release-prepare.mjs <major.minor.patch>
//
// This script does NOT commit or tag. Review the diff, then run scripts/release-build.mjs.
//
// No signing keys are committed or referenced here.

import { execSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

function run(cmd) {
  return execSync(cmd, { encoding: 'utf-8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
}

async function main() {
  const version = process.argv[2];
  if (!version || !/^\d+\.\d+\.\d+$/.test(version)) {
    console.error('Usage: node scripts/release-prepare.mjs <major.minor.patch>');
    process.exit(1);
  }

  // Verify clean working tree
  const status = run('git status --porcelain');
  if (status) {
    console.error('Working tree is not clean. Commit or stash changes first.');
    process.exit(1);
  }

  // Verify on main branch
  const branch = run('git branch --show-current');
  if (branch !== 'main' && branch !== 'master') {
    console.error(`Not on main/master branch (current: ${branch})`);
    process.exit(1);
  }

  // Bump version in package.json
  const pkgPath = 'package.json';
  const pkg = JSON.parse(readFileSync(pkgPath, 'utf-8'));
  pkg.version = version;
  writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n');

  // Bump version in src-tauri/Cargo.toml
  const cargoPath = 'src-tauri/Cargo.toml';
  let cargo = readFileSync(cargoPath, 'utf-8');
  const newCargo = cargo.replace(/^version = ".*"$/m, `version = "${version}"`);
  if (newCargo === cargo) {
    console.error(`Could not find version line in ${cargoPath}`);
    process.exit(1);
  }
  writeFileSync(cargoPath, newCargo);

  console.log(`Prepared release v${version}`);
  console.log('Next: review the diff (`git diff`), then run scripts/release-build.mjs');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
