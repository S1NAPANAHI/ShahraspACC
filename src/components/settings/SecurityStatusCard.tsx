import { ShieldCheck, Clock, Smartphone, AlertCircle } from 'lucide-react';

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

const STATUS_ROW_STYLE: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: '10px 0',
  borderBottom: '1px solid rgba(255,255,255,0.06)',
};

const STATUS_LABEL_STYLE: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 10,
  color: '#F4F5F7',
  fontSize: 14,
};

const BADGE_STYLE: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  padding: '4px 10px',
  borderRadius: 9999,
  fontSize: 11,
  fontWeight: 600,
};

const MUTED_STYLE: React.CSSProperties = {
  color: '#8E96A8',
  fontSize: 13,
};

function StatusRow({
  icon: Icon,
  label,
  value,
  badgeColor,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  badgeColor?: 'green' | 'amber' | 'gray';
}) {
  const badgeStyle: React.CSSProperties = {
    ...BADGE_STYLE,
    background: badgeColor === 'green'
      ? 'rgba(16, 185, 129, 0.15)'
      : badgeColor === 'amber'
      ? 'rgba(245, 158, 11, 0.15)'
      : 'rgba(142, 150, 168, 0.15)',
    color: badgeColor === 'green' ? '#10B981' : badgeColor === 'amber' ? '#F59E0B' : '#8E96A8',
  };
  return (
    <div style={STATUS_ROW_STYLE}>
      <div style={STATUS_LABEL_STYLE}>
        <Icon className="size-4" aria-hidden="true" style={{ color: '#F59E0B' }} />
        {label}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        {value && <span style={MUTED_STYLE}>{value}</span>}
        {badgeColor && (
          <span style={badgeStyle}>
            {badgeColor === 'green' ? 'فعال' : badgeColor === 'amber' ? 'غیرفعال' : 'محدود'}
          </span>
        )}
      </div>
    </div>
  );
}

export default function SecurityStatusCard() {
  return (
    <div style={CARD_STYLE}>
      <div style={CARD_HEADER_STYLE}>
        <span style={CARD_ICON_STYLE}>
          <ShieldCheck className="size-4" aria-hidden="true" />
        </span>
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
            وضعیت امنیت حساب
          </h3>
          <p
            style={{
              margin: '2px 0 0',
              color: '#8E96A8',
              fontSize: 13,
              lineHeight: 1.6,
            }}
          >
            اطلاعات وضعیت امنیتی و نشست‌های فعال
          </p>
        </div>
      </div>
      <div>
        <StatusRow
          icon={ShieldCheck}
          label="وضعیت حساب"
          value=""
          badgeColor="green"
        />
        <StatusRow
          icon={Clock}
          label="آخرین ورود"
          value="امروز، ۰۰:۴۵"
          badgeColor="gray"
        />
        <StatusRow
          icon={AlertCircle}
          label="ورود دو مرحله‌ای (2FA)"
          value=""
          badgeColor="amber"
        />
        <StatusRow
          icon={Smartphone}
          label="نشست‌های فعال"
          value="۱ دستگاه فعال"
          badgeColor="gray"
        />
      </div>
    </div>
  );
}