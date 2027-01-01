// scripts/restore-db.mjs
// Restores the Ledger SQLite database from a backup created by scripts/backup-db.mjs.
//
// Safety: this overwrites the live database file. The caller must ensure the Ledger
// application is NOT running (not holding the DB open) before restoring. The script
// verifies the backup's integrity (`PRAGMA integrity_check`) before replacing the
// live file, and verifies the restored file afterwards. WAL sidecars (-wal/-shm)
// are replaced/removed so a fresh consistent state is opened on next launch.
//
// Usage:
//   node scripts/restore-db.mjs --db <path> --file <backup.db>
//
//   --db <path>   Path to the live ledger.db (default: ./ledger.db, or LEDGER_DB_PATH env)
//   --file <path> Path to the backup .db file to restore from (required)
//   --help        Show this help

import { existsSync, promises as fsp } from 'node:fs';

import {
  resolveDbPath,
  hasFlag,
  flagValue,
  sqlite3Available,
  runSqlite3,
  sidecarFiles,
  removeIfExists,
} from './_sqlite.mjs';

const USAGE = `
Usage: node scripts/restore-db.mjs --db <path> --file <backup.db>

Restores the Ledger SQLite database from a backup file.

Options:
  --db <path>   Path to the live ledger.db (default: ./ledger.db, or LEDGER_DB_PATH env)
  --file <path> Path to the backup .db file to restore from (required)
  --help        Show this help

Safety:
  Stop the Ledger application before restoring. The script overwrites the live DB
  file and verifies integrity before and after the replacement.
`;

function fail(message) {
  console.error(`ERROR: ${message}`);
  process.exit(1);
}

async function main() {
  const argv = process.argv.slice(2);

  if (hasFlag(argv, '--help')) {
    console.log(USAGE);
    return;
  }

  const db = resolveDbPath(argv);
  const backup = flagValue(argv, '--file');
  if (!backup) fail('--file <backup.db> is required');
  if (!existsSync(db)) fail(`Live database file not found: ${db}`);
  if (!existsSync(backup)) fail(`Backup file not found: ${backup}`);

  console.warn('SAFETY: Ensure the Ledger application is stopped before restoring the database.');

  // 1. Verify the backup's integrity before touching the live file.
  if (sqlite3Available()) {
    const backupIntegrity = runSqlite3(backup, ['PRAGMA integrity_check;']);
    if (backupIntegrity !== 'ok') {
      fail(`Backup integrity check failed (not restored): ${backupIntegrity}`);
    }
  } else {
    console.warn('WARN: sqlite3 CLI not found; skipping pre-restore integrity check.');
  }

  // 2. Replace the live db file with the backup.
  await fsp.copyFile(backup, db);

  // 3. Replace sidecars if they exist alongside the backup; otherwise remove stale ones.
  const backupBaseDir = backup.split(/[\\/]/).slice(0, -1).join('/') || '.';
  const backupBase = backup.split(/[\\/]/).pop();
  for (const suffix of ['-wal', '-shm']) {
    const backupSidecar = backupBaseDir ? `${backupBaseDir}/${backupBase}${suffix}` : `${backupBase}${suffix}`;
    const liveSidecar = `${db}${suffix}`;
    if (existsSync(backupSidecar)) {
      await fsp.copyFile(backupSidecar, liveSidecar);
    } else {
      await removeIfExists(liveSidecar);
    }
  }

  // 4. Verify the restored database.
  if (sqlite3Available()) {
    const restoredIntegrity = runSqlite3(db, ['PRAGMA integrity_check;']);
    if (restoredIntegrity !== 'ok') {
      fail(`Restored database integrity check failed: ${restoredIntegrity}`);
    }
    const journalMode = runSqlite3(db, ['PRAGMA journal_mode;']);
    console.log(`OK: restored ${backup} -> ${db} (journal_mode=${journalMode}, integrity ok)`);
  } else {
    console.log(`OK: restored ${backup} -> ${db} (integrity check skipped; install sqlite3 to verify)`);
  }
}

main().catch((err) => fail(err.message));
