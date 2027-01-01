import { invokeStruct } from './invokeStruct';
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
  return invokeStruct<FiscalPeriod[]>('get_fiscal_periods', input);
}

export async function getCurrentFiscalPeriod(
  input: GetCurrentFiscalPeriodInput
): Promise<FiscalPeriod | null> {
  return invokeStruct<FiscalPeriod | null>('get_current_fiscal_period', input);
}

export async function openFiscalPeriod(input: OpenFiscalPeriodInput): Promise<FiscalPeriod> {
  return invokeStruct<FiscalPeriod>('open_fiscal_period', input);
}

export async function closeFiscalPeriod(input: CloseFiscalPeriodInput): Promise<FiscalPeriod> {
  return invokeStruct<FiscalPeriod>('close_fiscal_period', input);
}

export async function reopenFiscalPeriod(input: ReopenFiscalPeriodInput): Promise<FiscalPeriod> {
  return invokeStruct<FiscalPeriod>('reopen_fiscal_period', input);
}

export async function isDateInOpenPeriod(input: IsDateInOpenPeriodInput): Promise<boolean> {
  return invokeStruct<boolean>('is_date_in_open_period', input);
}
