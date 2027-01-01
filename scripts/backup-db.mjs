// scripts/backup-db.mjs
// Creates a consistent backup of the Ledger SQLite database.
//
// Preferred method: the `sqlite3` CLI online backup API (`.backup`), which is
// WAL-safe and produces a single self-contained, transactionally-consistent file.
// Fallback (no `sqlite3` CLI): copies the main db file plus its -wal/-shm sidecars
// together — best-effort only, clearly warned.
//
// Usage:
//   node scripts/backup-db.mjs [--db <path>] [--out <file|dir>]
//
//   --db <path>   Path to ledger.db (default: ./ledger.db, or LEDGER_DB_PATH env)
//   --out <file>  Backup destination file (default: backups/ledger-<utc>.db)
//   --out <dir>   Backup directory; a timestamped file is created inside it
//   --help        Show this help
//
// WAL mode note:
//   The Ledger database runs in WAL mode (journal_mode=WAL). A plain copy of
//   ledger.db alone can miss committed data sitting in ledger.db-wal. The
//   sqlite3 CLI .backup command checkpoints the WAL and produces a consistent
//   single-file snapshot. Install sqlite3 (https://sqlite.org/download) for full
//   correctness. Without it, this script copies db + -wal + -shm sidecars.

import { existsSync, promises as fsp } from 'node:fs';
import { basename, join } from 'node:path';

import {
  resolveDbPath,
  hasFlag,
  flagValue,
  sqlite3Available,
  runSqlite3,
  dbFiles,
  ensureParentDir,
  SQLITE_INSTALL_URL,
} from './_sqlite.mjs';

const USAGE = `
Usage: node scripts/backup-db.mjs [--db <path>] [--out <file|dir>]

Creates a consistent backup of the Ledger SQLite database.

Options:
  --db <path>    Path to the ledger.db file (default: ./ledger.db, or LEDGER_DB_PATH env)
  --out <file>   Backup destination file (default: backups/ledger-<utc>.db)
  --out <dir>    Backup directory; a timestamped file is created inside it
  --help         Show this help

WAL mode note:
  The Ledger database runs in WAL mode (journal_mode=WAL). A plain file copy of
  ledger.db alone can miss committed data sitting in ledger.db-wal. The sqlite3
  CLI .backup command checkpoints the WAL and produces a consistent single-file
  snapshot. Install sqlite3 (${SQLITE_INSTALL_URL}) for full correctness. Without
  it, this script copies db + -wal + -shm sidecars together (best-effort).
`;

function fail(message) {
  console.error(`ERROR: ${message}`);
  process.exit(1);
}

function utcTimestamp() {
  return new Date().toISOString().replace(/[:.]/g, '-').replace('Z', '');
}

async function isDirectory(path) {
  try {
    const stat = await fsp.stat(path);
    return stat.isDirectory();
  } catch {
    return false;
  }
}

async function main() {
  const argv = process.argv.slice(2);

  if (hasFlag(argv, '--help')) {
    console.log(USAGE);
    return;
  }

  const db = resolveDbPath(argv);
  if (!existsSync(db)) fail(`Database file not found: ${db}`);

  const outArg = flagValue(argv, '--out');
  const stamp = utcTimestamp();
  const defaultFile = `ledger-${stamp}.db`;

  let out;
  if (outArg) {
    out = (await isDirectory(outArg)) ? join(outArg, defaultFile) : outArg;
  } else {
    await fsp.mkdir('backups', { recursive: true });
    out = join('backups', defaultFile);
  }

  await ensureParentDir(out);

  if (sqlite3Available()) {
    // Online backup: WAL-safe, single self-consistent file.
    runSqlite3(db, ['.backup', out]);
    console.log(`OK: backed up ${db} -> ${out} (sqlite3 .backup, WAL-safe)`);
    return;
  }

  // Fallback: copy main db + sidecars together into the same directory.
  const outDir = join(out, '..');
  const outBase = basename(out); // e.g. ledger-2026-12-05T22-43-00.db
  await fsp.mkdir(outDir, { recursive: true });
  await fsp.copyFile(db, out);
  for (const f of dbFiles(db)) {
    if (f === db) continue;
    // SQLite names sidecars <filename>-wal / <filename>-shm using the full db filename.
    await fsp.copyFile(f, join(outDir, `${outBase}${f.slice(db.length)}`));
  }
  console.warn(`WARN: sqlite3 CLI not found (${SQLITE_INSTALL_URL}); copied ${db} + WAL sidecars`);
  console.warn(`WARN: Best-effort only. For a consistent single-file backup, install sqlite3.`);
  console.log(`OK: copied ${db} and WAL sidecars -> ${outDir} (best-effort)`);
}

main().catch((err) => fail(err.message));
