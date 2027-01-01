type PeriodStatus = 'open' | 'closed' | 'locked';

interface FiscalPeriod {
  id: string;
  start_date: string;
  end_date: string;
  status: PeriodStatus;
  is_current: boolean;
  profile_id: string;
  closed_at: string | null;
  closed_reason: string | null;
  created_at: string;
  updated_at: string;
}

interface OpenFiscalPeriodInput {
  profile_id: string;
  start_date: string;
  end_date: string;
}

interface CloseFiscalPeriodInput {
  profile_id: string;
  reason: string;
}

interface ReopenFiscalPeriodInput {
  period_id: string;
}

interface GetFiscalPeriodsInput {
  profile_id: string;
}

interface GetCurrentFiscalPeriodInput {
  profile_id: string;
}

interface IsDateInOpenPeriodInput {
  profile_id: string;
  date: string;
}

export type {
  PeriodStatus,
  FiscalPeriod,
  OpenFiscalPeriodInput,
  CloseFiscalPeriodInput,
  ReopenFiscalPeriodInput,
  GetFiscalPeriodsInput,
  GetCurrentFiscalPeriodInput,
  IsDateInOpenPeriodInput,
};
