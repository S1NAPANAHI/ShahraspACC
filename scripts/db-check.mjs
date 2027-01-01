// scripts/db-check.mjs
// Runs WAL and integrity checks on the Ledger SQLite database.
//
// Reports journal mode, integrity check result, foreign-key violations, WAL
// checkpoint status, page count, freelist count, and page size. Exits with a
// nonzero code when integrity fails or foreign-key violations are found so it can
// be used in CI or pre-backup guard scripts.
//
// Usage:
//   node scripts/db-check.mjs [--db <path>]
//
//   --db <path>   Path to ledger.db (default: ./ledger.db, or LEDGER_DB_PATH env)
//   --help        Show this help

import { existsSync } from 'node:fs';

import {
  resolveDbPath,
  hasFlag,
  flagValue,
  sqlite3Available,
  runSqlite3,
} from './_sqlite.mjs';

const USAGE = `
Usage: node scripts/db-check.mjs [--db <path>]

Runs WAL and integrity checks on the Ledger SQLite database.

Options:
  --db <path>   Path to the ledger.db file (default: ./ledger.db, or LEDGER_DB_PATH env)
  --help        Show this help

Exit codes:
  0  All checks passed (integrity ok, no foreign-key violations).
  1  Integrity check failed or foreign-key violations found.
  2  sqlite3 CLI unavailable (checks cannot be run).
`;

function fail(message, code) {
  console.error(`ERROR: ${message}`);
  process.exit(code);
}

async function main() {
  const argv = process.argv.slice(2);

  if (hasFlag(argv, '--help')) {
    console.log(USAGE);
    return;
  }

  const db = resolveDbPath(argv);
  if (!existsSync(db)) fail(`Database file not found: ${db}`, 1);

  if (!sqlite3Available()) {
    console.warn(`WARN: sqlite3 CLI not found (https://sqlite.org/download); PRAGMA checks cannot run.`);
    process.exit(2);
  }

  let ok = true;
  const lines = [`Ledger DB check: ${db}`, ''];

  const journalMode = runSqlite3(db, ['PRAGMA journal_mode;']);
  lines.push(`journal_mode: ${journalMode}`);

  const integrity = runSqlite3(db, ['PRAGMA integrity_check;']);
  lines.push(`integrity_check: ${integrity}`);
  if (integrity !== 'ok') ok = false;

  const fk = runSqlite3(db, ['PRAGMA foreign_key_check;']);
  lines.push(`foreign_key_check: ${fk.trim() || '(no violations)'}`);
  if (fk.trim().length > 0) ok = false;

  const checkpoint = runSqlite3(db, ['PRAGMA wal_checkpoint(PASSIVE);']);
  lines.push(`wal_checkpoint(PASSIVE): [busy, logged, checkpointed] = ${checkpoint}`);

  const pageCount = runSqlite3(db, ['PRAGMA page_count;']);
  const freelistCount = runSqlite3(db, ['PRAGMA freelist_count;']);
  const pageSize = runSqlite3(db, ['PRAGMA page_size;']);
  const approxBytes = Number(pageCount) * Number(pageSize);
  lines.push(`page_count: ${pageCount}`);
  lines.push(`freelist_count: ${freelistCount}`);
  lines.push(`page_size: ${pageSize}`);
  lines.push(`approx_size_bytes: ${Number.isFinite(approxBytes) ? approxBytes : 'n/a'}`);

  console.log(lines.join('\n'));
  process.exit(ok ? 0 : 1);
}

main().catch((err) => fail(err.message, 1));
