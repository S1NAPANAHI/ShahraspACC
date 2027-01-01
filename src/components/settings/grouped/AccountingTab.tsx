import type { ReactNode } from 'react';
import { FileText, Landmark, Layers, ListOrdered } from 'lucide-react';
import type { OnboardingProfile } from '@/lib/ipc/onboarding';
import NumberingSection from '@/components/settings/NumberingSection';
import CategoriesSection from '@/components/settings/CategoriesSection';
import AccountsSection from '@/components/settings/AccountsSection';
import InvoiceSection from '@/components/settings/InvoiceSection';

interface AccountingTabProps {
  profile: OnboardingProfile;
}

interface SettingsCardProps {
  icon: ReactNode;
  title: string;
  subtitle: string;
  children: ReactNode;
}

const CARD_STYLE: React.CSSProperties = {
  background: '#2D2D2D',
  border: 'none',
  borderRadius: '16px',
  padding: '22px 24px',
  boxShadow: '0 1px 2px rgba(0,0,0,0.4), 0 8px 24px rgba(0,0,0,0.18)',
};

const CARD_HEADER_STYLE: React.CSSProperties = {
  display: 'flex',
  alignItems: 'flex-start',
  gap: 12,
  marginBottom: 16,
};

const CARD_ICON_STYLE: React.CSSProperties = {
  flex: '0 0 32px',
  width: 32,
  height: 32,
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: 10,
  background: 'rgba(245, 158, 11, 0.12)',
  color: '#F59E0B',
};

function SettingsCard({ icon, title, subtitle, children }: SettingsCardProps) {
  return (
    <div style={CARD_STYLE}>
      <div style={CARD_HEADER_STYLE}>
        <span style={CARD_ICON_STYLE}>{icon}</span>
        <div style={{ minWidth: 0 }}>
          <h3
            style={{
              margin: 0,
              color: '#F4F5F7',
              fontSize: 16,
              fontWeight: 700,
              lineHeight: 1.4,
            }}
          >
            {title}
          </h3>
          <p
            style={{
              margin: '2px 0 0',
              color: '#8E96A8',
              fontSize: 13,
              lineHeight: 1.6,
            }}
          >
            {subtitle}
          </p>
        </div>
      </div>
      {children}
    </div>
  );
}

export default function AccountingTab({ profile }: AccountingTabProps) {
  return (
    <div
      style={{
        maxWidth: 960,
        marginInline: 'auto',
        display: 'flex',
        flexDirection: 'column',
        gap: 16,
        padding: 24,
      }}
    >
      <SettingsCard
        icon={<ListOrdered className="size-4" aria-hidden="true" />}
        title="قالب شماره‌گذاری اسناد"
        subtitle="پیشوند، قالب و شمارنده اسناد و فاکتور"
      >
        <NumberingSection profile={profile} />
      </SettingsCard>
      <SettingsCard
        icon={<Layers className="size-4" aria-hidden="true" />}
        title="دسته‌بندی‌ها"
        subtitle="دسته‌بندی کالا و خدمت و گروه‌بندی پیش‌فرض"
      >
        <CategoriesSection profile={profile} />
      </SettingsCard>
      <SettingsCard
        icon={<Landmark className="size-4" aria-hidden="true" />}
        title="سرفصل‌های حسابداری"
        subtitle="سرفصل‌ها و پیش‌فرض‌های حسابداری"
      >
        <AccountsSection profile={profile} />
      </SettingsCard>
      <SettingsCard
        icon={<FileText className="size-4" aria-hidden="true" />}
        title="قالب فاکتور و چاپ"
        subtitle="قالب فاکتور، لوگو و تنظیمات چاپ"
      >
        <InvoiceSection profile={profile} />
      </SettingsCard>
    </div>
  );
}