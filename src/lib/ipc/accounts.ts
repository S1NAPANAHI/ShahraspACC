import { invoke } from './invoke';
import type { Account, CreateAccountInput, UpdateAccountInput } from '@/types/account';

export function listAccounts(): Promise<Account[]> {
  return invoke<Account[]>('list_accounts');
}

export async function getAccount(id: string): Promise<Account | null> {
  // The backend registers `list_accounts`; the dedicated `get_account` command
  // is not registered yet, so resolve the single account from the list.
  const accounts = await listAccounts();
  return accounts.find(account => account.id === id) ?? null;
}

export function deleteAccount(id: string): Promise<void> {
  return invoke<void>('delete_account', { id });
}

export function createAccount(input: CreateAccountInput): Promise<Account> {
  return invoke<Account>('create_account', input as unknown as Record<string, unknown>);
}

export function updateAccount(input: UpdateAccountInput): Promise<Account> {
  return invoke<Account>('update_account', input as unknown as Record<string, unknown>);
}
