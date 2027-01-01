import type { OnboardingProfile } from '@/lib/ipc/onboarding';
import CurrencyDisplaySection from '@/components/settings/CurrencyDisplaySection';
import CalendarSection from '@/components/settings/CalendarSection';
import FiscalSection from '@/components/settings/FiscalSection';
import TaxSection from '@/components/settings/TaxSection';
import PaymentSection from '@/components/settings/PaymentSection';

interface FinancialTabProps {
  profile: OnboardingProfile;
}

export default function FinancialTab({ profile }: FinancialTabProps) {
  return (
    <div className="flex flex-col gap-6 p-6">
      <div
        className="rounded-[16px]"
        style={{
          background: '#2D2D2D',
          border: 'none',
          borderRadius: '16px',
          padding: '20px 24px',
          boxShadow: 'var(--fs-shadow-card)',
        }}
      >
        <CurrencyDisplaySection profile={profile} />
      </div>
      <div
        className="rounded-[16px]"
        style={{
          background: '#2D2D2D',
          border: 'none',
          borderRadius: '16px',
          padding: '20px 24px',
          boxShadow: 'var(--fs-shadow-card)',
        }}
      >
        <CalendarSection profile={profile} />
      </div>
      <div
        className="rounded-[16px]"
        style={{
          background: '#2D2D2D',
          border: 'none',
          borderRadius: '16px',
          padding: '20px 24px',
          boxShadow: 'var(--fs-shadow-card)',
        }}
      >
        <FiscalSection profile={profile} />
      </div>
      <div
        className="rounded-[16px]"
        style={{
          background: '#2D2D2D',
          border: 'none',
          borderRadius: '16px',
          padding: '20px 24px',
          boxShadow: 'var(--fs-shadow-card)',
        }}
      >
        <TaxSection profile={profile} />
      </div>
      <div
        className="rounded-[16px]"
        style={{
          background: '#2D2D2D',
          border: 'none',
          borderRadius: '16px',
          padding: '20px 24px',
          boxShadow: 'var(--fs-shadow-card)',
        }}
      >
        <PaymentSection profile={profile} />
      </div>
    </div>
  );
}
