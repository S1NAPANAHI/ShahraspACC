// scripts/_sqlite.mjs
// Shared zero-dependency helpers for the Ledger SQLite backup/restore/check scripts.
// Uses only node:fs and node:child_process. Requires the `sqlite3` CLI on PATH for
// online backup (.backup) and PRAGMA checks; degrades to file copying when the CLI
// is absent (best-effort, clearly warned).
//
// These helpers operate on the Ledger database file only. The app's DB lives at
// <app_data_dir>/ledger.db (src-tauri/src/lib.rs) and runs in WAL mode
// (src-tauri/src/infrastructure/db.rs, migration 001), so sidecar files
// <db>-wal and <db>-shm must be handled alongside the main file.

import { execFileSync } from 'node:child_process';
import { existsSync, promises as fsp } from 'node:fs';

export const DEFAULT_DB_PATH = './ledger.db';
export const SIDECAR_SUFFIXES = ['-wal', '-shm'];
export const SQLITE_INSTALL_URL = 'https://sqlite.org/download';

/** Resolve the database path: --db flag > LEDGER_DB_PATH env > ./ledger.db */
export function resolveDbPath(argv) {
  const flag = flagValue(argv, '--db');
  if (flag) return flag;
  const env = process.env.LEDGER_DB_PATH;
  if (env) return env;
  return DEFAULT_DB_PATH;
}

/** Return the value bound to `--name` in argv, or undefined. */
export function flagValue(argv, name) {
  const idx = argv.indexOf(name);
  if (idx === -1 || idx + 1 >= argv.length) return undefined;
  const value = argv[idx + 1];
  if (value === undefined || value.startsWith('--')) return undefined;
  return value;
}

/** Return true if argv contains `--name`. */
export function hasFlag(argv, name) {
  return argv.includes(name);
}

/** Return true if the `sqlite3` CLI is available on PATH (no shell, no output). */
export function sqlite3Available() {
  try {
    execFileSync('sqlite3', ['--version'], { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
}

/**
 * Run `sqlite3 <db> <args...>` directly (no shell) and return trimmed stdout.
 * Throws an Error with stderr/detail on failure.
 * Examples:
 *   runSqlite3(db, ['.backup', '/path/out.db'])
 *   runSqlite3(db, ['PRAGMA integrity_check;'])
 *   runSqlite3(db, ['PRAGMA journal_mode;'])
 */
export function runSqlite3(db, args) {
  let output;
  try {
    output = execFileSync('sqlite3', [db, ...args], {
      encoding: 'utf-8',
      stdio: ['ignore', 'pipe', 'pipe'],
    }).trim();
  } catch (err) {
    const detail = err.stderr ? err.stderr.toString().trim() : err.message;
    throw new Error(`sqlite3 failed for ${db}: ${detail}`);
  }
  return output;
}

/** All files that make up a WAL database that exist on disk: main db + sidecars. */
export function dbFiles(db) {
  return [db, ...SIDECAR_SUFFIXES.map((suffix) => db + suffix)].filter(existsSync);
}

/** Sidecar files only (-wal / -shm) that exist on disk. */
export function sidecarFiles(db) {
  return SIDECAR_SUFFIXES.map((suffix) => db + suffix).filter(existsSync);
}

/** Copy each file in `srcs` into `destDir`, preserving the base file name. */
export async function copyFiles(srcs, destDir) {
  await fsp.mkdir(destDir, { recursive: true });
  for (const src of srcs) {
    const name = src.split(/[\\/]/).pop();
    await fsp.copyFile(src, `${destDir}/${name}`);
  }
}

/** Ensure the parent directory of `filePath` exists. */
export async function ensureParentDir(filePath) {
  const { dirname } = await import('node:path');
  await fsp.mkdir(dirname(filePath), { recursive: true });
}

/** Remove a file if it exists, ignoring "not found" errors. */
export async function removeIfExists(filePath) {
  try {
    await fsp.unlink(filePath);
  } catch (err) {
    if (err.code !== 'ENOENT') throw err;
  }
}
