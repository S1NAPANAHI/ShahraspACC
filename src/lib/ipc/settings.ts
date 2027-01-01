import { invoke } from './invoke';

/** Record counts for the main tables, surfaced in the database-info section. */
export interface RecordCounts {
  accounts: number;
  journal_entries: number;
  journal_lines: number;
  users: number;
  workspaces: number;
  currencies: number;
  expenses: number;
}

/** Database file information returned by `get_database_info`. */
export interface DatabaseInfo {
  size: number;
  path: string;
  record_counts: RecordCounts;
}

/** Copy the SQLite database to `destinationPath`. Resolves with the destination path. */
export function backupDatabase(destinationPath: string): Promise<string> {
  return invoke('backup_database', { destination_path: destinationPath });
}

/** Copy `sourcePath` over the live SQLite database. */
export function restoreDatabase(sourcePath: string): Promise<void> {
  return invoke('restore_database', { source_path: sourcePath });
}

/** Return the database file size, path, and per-table record counts. */
export function getDatabaseInfo(): Promise<DatabaseInfo> {
  return invoke('get_database_info', {});
}
