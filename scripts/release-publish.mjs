// scripts/release-publish.mjs
// Publish release to GitHub: create a draft release and upload installer assets.
//
// Usage: node scripts/release-publish.mjs <version>
//
// Creates a DRAFT release (not published). Publish manually via GitHub UI
// after reviewing artifacts. This respects docs/PROJECT.md §8: no agent
// action may publish a release build without explicit human approval.
//
// Requires: gh (GitHub CLI) with GH_TOKEN or GITHUB_TOKEN.
// No signing keys are committed or referenced here.

import { execSync } from 'node:child_process';

function run(cmd) {
  console.log(`$ ${cmd}`);
  execSync(cmd, { stdio: 'inherit' });
}

async function main() {
  const version = process.argv[2];
  if (!version || !/^v?\d+\.\d+\.\d+$/.test(version)) {
    console.error('Usage: node scripts/release-publish.mjs <version>');
    process.exit(1);
  }
  const tag = version.startsWith('v') ? version : `v${version}`;

  run(`gh release create "${tag}" --title "${tag}" --generate-notes --draft`);
  run(`gh release upload "${tag}" src-tauri/target/release/bundle/msi/*.msi src-tauri/target/release/bundle/nsis/*.exe`);

  console.log(`\nDraft release ${tag} created with installer assets.`);
  console.log('Publish manually via GitHub UI when ready.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
