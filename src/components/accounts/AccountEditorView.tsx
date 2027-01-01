import type { Account } from '@/types/account';

interface Props {
  account: Account;
  onEdit: () => void;
  onBack: () => void;
}

const fieldRow = (label: string, value: React.ReactNode) => (
  <div
    style={{ display: 'flex', justifyContent: 'space-between', gap: '16px', marginBottom: '10px' }}
  >
    <span style={{ color: '#71717A', fontSize: '13px', fontWeight: '500' }}>{label}</span>
    <div style={{ color: '#F4F4F5', fontSize: '14px' }}>{value}</div>
  </div>
);

const typeConfig = {
  asset: { label: 'دارایی', bg: 'rgba(16, 185, 129, 0.12)', text: '#34D399' },
  liability: { label: 'بدهی', bg: 'rgba(161, 161, 161, 0.12)', text: '#A1A1AA' },
  equity: { label: 'حقوق مالکانه', bg: 'rgba(99, 102, 241, 0.12)', text: '#818CF8' },
  revenue: { label: 'درآمد', bg: 'rgba(16, 185, 129, 0.12)', text: '#34D399' },
  expense: { label: 'هزینه', bg: 'rgba(245, 158, 11, 0.12)', text: '#F59E0B' },
} as const;

const typeFor = (type: string) => typeConfig[type as keyof typeof typeConfig] ?? typeConfig.asset;

const card = (title: string, children: React.ReactNode) => (
  <section
    style={{
      background: '#121418',
      border: '1px solid rgba(255,255,255,0.07)',
      borderRadius: '16px',
      padding: '20px 22px',
    }}
  >
    <h3
      style={{
        color: '#F4F4F5',
        fontSize: '15px',
        fontWeight: '700',
        margin: '0 0 14px 0',
        letterSpacing: '-0.01em',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
      }}
    >
      <span
        style={{
          width: '8px',
          height: '8px',
          borderRadius: '50%',
          background: '#F59E0B',
          display: 'inline-block',
        }}
      />
      {title}
    </h3>
    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>{children}</div>
  </section>
);

export default function AccountEditorView({ account, onEdit, onBack }: Props) {
  const type = typeFor(account.account_type);

  return (
    <div style={{ fontFamily: "'Vazirmatn Variable', Vazirmatn, system-ui, sans-serif" }}>
      <div className="max-w-[1520px] mx-auto px-6 py-12">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '34px',
          }}
        >
          <div>
            <h1
              style={{
                color: '#F4F4F5',
                fontSize: '20px',
                fontWeight: '700',
                margin: 0,
                letterSpacing: '-0.02em',
              }}
            >
              مشاهده جزئیات حساب
            </h1>
            <p style={{ color: '#A1A1AA', fontSize: '13px', margin: '6px 0 0 0' }}>
              نمایش زیرساختی و خواندنی مشخصات حساب
            </p>
          </div>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              type="button"
              onClick={onBack}
              style={{
                background: 'transparent',
                color: '#A1A1AA',
                borderRadius: '10px',
                padding: '10px 18px',
                fontSize: '14px',
                fontWeight: '600',
                border: '1px solid rgba(255,255,255,0.10)',
                cursor: 'pointer',
              }}
            >
              بازگشت به لیست
            </button>
            <button
              type="button"
              onClick={onEdit}
              style={{
                background: 'transparent',
                color: '#F59E0B',
                borderRadius: '10px',
                padding: '10px 18px',
                fontSize: '14px',
                fontWeight: '700',
                border: '1px solid rgba(245,158,11,0.45)',
                cursor: 'pointer',
              }}
            >
              ویرایش حساب
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-8">
          {card(
            'شناسه‌یی',
            <div>
              {fieldRow('نام', account.name)}
              {fieldRow(
                'کد',
                <span
                  dir="ltr"
                  style={{
                    fontFamily: "'JetBrains Mono', Consolas, monospace'",
                    fontSize: '13px',
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {account.code}
                </span>
              )}
              {fieldRow('نوع حساب', type.label)}
              {fieldRow('واحد پول', <span dir="ltr">{account.currency}</span>)}
            </div>
          )}

          {card(
            'تاريخچه',
            <div>
              {fieldRow('تاريخ ایجاد', account.created_at)}
              {fieldRow('آخرين ویرایش', account.updated_at)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
