import type { OnboardingProfile } from '@/lib/ipc/onboarding';

const MODULES_BY_TEMPLATE: Record<string, string[]> = {
  minimal: ['journal', 'ledger', 'trial_balance'],
  standard: [
    'journal',
    'ledger',
    'trial_balance',
    'inventory',
    'purchase',
    'sales',
    'checks',
    'financial_reports',
  ],
  full: [
    'journal',
    'ledger',
    'trial_balance',
    'inventory',
    'purchase',
    'sales',
    'checks',
    'financial_reports',
    'cost_accounting',
    'budgeting',
    'multi_branch',
    'api',
  ],
};

interface OnboardingSetupInput {
  business_name?: string;
  businessName?: string;
  currency?: string;
  fiscal_year_start?: string;
  fiscalYearStart?: string;
  coa_template?: string;
  coaTemplate?: string;
  username?: string;
  password?: string;
  security_answers?: unknown;
}

// The real command sequence is a single atomic onboarding_complete_setup.

let seq = 4000;
const nextId = (prefix: string) => `${prefix}-${++seq}`;

function inputOf<T>(args: Record<string, unknown> | undefined): T {
  const a = (args ?? {}) as Record<string, unknown>;
  return (a.input as T) ?? (a as unknown as T);
}

function clone<T>(value: T): T {
  return structuredClone(value);
}

function modulesForTemplate(templateId: string): string[] {
  return MODULES_BY_TEMPLATE[templateId] ?? MODULES_BY_TEMPLATE.standard;
}

export async function handleMockOnboardingCommand(
  cmd: string,
  args?: Record<string, unknown>
): Promise<unknown> {
  switch (cmd) {
    case 'onboarding_complete_setup': {
      const input = inputOf<OnboardingSetupInput>(args);
      const business_name = input.business_name ?? input.businessName ?? '';
      const currency = input.currency ?? 'RIAL';
      const fiscal_year_start = input.fiscal_year_start ?? input.fiscalYearStart ?? '03-21';
      const coa_template = input.coa_template ?? input.coaTemplate ?? 'standard';
      const username = input.username ?? `user_${coa_template}`;
      if (!business_name.trim()) throw new Error('Mock: business_name is required');
      if (!username.trim()) throw new Error('Mock: username is required');
      const workspace_id = nextId('mock-workspace');
      const user_id = nextId('mock-user');
      const profile: OnboardingProfile = {
        id: user_id,
        username,
        business_name,
        currency,
        fiscal_year_start,
        coa_template,
        modules: modulesForTemplate(coa_template),
        is_dev_mode: false,
      };
      return { ...clone(profile), success: true, workspace_id, user_id };
    }
    case 'onboarding_create_user': {
      throw new Error('Mock: onboarding_create_user is retired; use onboarding_complete_setup');
    }
    default:
      throw new Error(`Mock: unhandled onboarding command "${cmd}"`);
  }
}
