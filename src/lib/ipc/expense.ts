import { invoke } from './invoke';
import type { Expense, CreateExpenseInput, UpdateExpenseInput } from '@/types/expense';

export interface ReceiptAttachResult {
  url: string;
  file_name: string;
}

/**
 * Expense Tauri command wrappers.
 *
 * Contract (to be confirmed with the backend worktree — no expense commands exist
 * in this frontend worktree yet; see RECON.md Gap Analysis #1/#2):
 *   list_expenses        -> Expense[]
 *   get_expense { id }   -> Expense | null
 *   create_expense input -> Expense
 *   update_expense input -> Expense
 *   delete_expense { id } -> void
 *   attach_receipt { expenseId, fileName, mimeType, dataUrl } -> ReceiptAttachResult
 *
 * All calls go through Tauri `invoke` — no localStorage (tasking constraint).
 */

export async function listExpenses(): Promise<Expense[]> {
  return invoke<Expense[]>('list_expenses');
}

export async function getExpense(id: string): Promise<Expense | null> {
  return invoke<Expense | null>('get_expense', { id });
}

export async function createExpense(input: CreateExpenseInput): Promise<Expense> {
  return invoke<Expense>('create_expense', input as unknown as Record<string, unknown>);
}

export async function updateExpense(input: UpdateExpenseInput): Promise<Expense> {
  return invoke<Expense>('update_expense', input as unknown as Record<string, unknown>);
}

export async function deleteExpense(id: string): Promise<void> {
  return invoke<void>('delete_expense', { id });
}

export async function attachReceipt(params: {
  expenseId: string;
  fileName: string;
  mimeType: string;
  dataUrl: string;
}): Promise<ReceiptAttachResult> {
  return invoke<ReceiptAttachResult>('attach_receipt', params);
}
