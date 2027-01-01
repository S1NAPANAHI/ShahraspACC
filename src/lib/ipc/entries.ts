import { invoke } from './invoke';

export interface PostJournalEntryInput {
  profile_id: string;
  date: string;
  description: string;
  reference: string | null;
  lines: Array<{
    account_id: string;
    debit_minor: number;
    credit_minor: number;
    description: string | null;
  }>;
}

export function postJournalEntry(input: PostJournalEntryInput): Promise<void> {
  return invoke<void>('post_journal_entry', { input });
}

export function postJournalDraft(input: { id: string; profile_id: string }): Promise<void> {
  return invoke<void>('post_journal_draft', input);
}

export function postJournalDrafts(input: { ids: string[]; profile_id: string }): Promise<unknown> {
  return invoke('post_journal_drafts', input);
}

export function reverseJournalEntry(id: string, reason?: string): Promise<void> {
  return invoke<void>('reverse_journal_entry', { id, reason });
}
