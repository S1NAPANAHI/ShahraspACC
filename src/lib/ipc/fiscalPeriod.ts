import { invoke } from './invoke';
import type {
  FiscalPeriod,
  OpenFiscalPeriodInput,
  CloseFiscalPeriodInput,
  ReopenFiscalPeriodInput,
  GetFiscalPeriodsInput,
  GetCurrentFiscalPeriodInput,
  IsDateInOpenPeriodInput,
} from '@/types/fiscalPeriod';

export async function getFiscalPeriods(input: GetFiscalPeriodsInput): Promise<FiscalPeriod[]> {
  return invoke<FiscalPeriod[]>('get_fiscal_periods', input as unknown as Record<string, unknown>);
}

export async function getCurrentFiscalPeriod(
  input: GetCurrentFiscalPeriodInput
): Promise<FiscalPeriod | null> {
  return invoke<FiscalPeriod | null>(
    'get_current_fiscal_period',
    input as unknown as Record<string, unknown>
  );
}

export async function openFiscalPeriod(input: OpenFiscalPeriodInput): Promise<FiscalPeriod> {
  return invoke<FiscalPeriod>('open_fiscal_period', input as unknown as Record<string, unknown>);
}

export async function closeFiscalPeriod(input: CloseFiscalPeriodInput): Promise<FiscalPeriod> {
  return invoke<FiscalPeriod>('close_fiscal_period', input as unknown as Record<string, unknown>);
}

export async function reopenFiscalPeriod(input: ReopenFiscalPeriodInput): Promise<FiscalPeriod> {
  return invoke<FiscalPeriod>('reopen_fiscal_period', input as unknown as Record<string, unknown>);
}

export async function isDateInOpenPeriod(input: IsDateInOpenPeriodInput): Promise<boolean> {
  return invoke<boolean>('is_date_in_open_period', input as unknown as Record<string, unknown>);
}
