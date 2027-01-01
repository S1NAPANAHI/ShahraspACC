import { invoke } from './invoke';
import type { Cheque, CreateChequeInput, UpdateChequeInput } from '@/types/cheque';

export async function listCheques(): Promise<Cheque[]> {
  return invoke<Cheque[]>('list_cheques');
}
export async function getCheque(id: string): Promise<Cheque | null> {
  return invoke<Cheque | null>('get_cheque', { id });
}
export async function createCheque(input: CreateChequeInput): Promise<Cheque> {
  return invoke<Cheque>('create_cheque', input as unknown as Record<string, unknown>);
}
export async function updateCheque(input: UpdateChequeInput): Promise<Cheque> {
  return invoke<Cheque>('update_cheque', input as unknown as Record<string, unknown>);
}
export async function deleteCheque(id: string): Promise<void> {
  return invoke<void>('delete_cheque', { id });
}
