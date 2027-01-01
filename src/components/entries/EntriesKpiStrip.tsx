import commonConstants from '@/components/shell/commonConstants';

export interface EntriesKpiStripProps {
  total: number;
  draftCount: number;
  postedCount: number;
  reversedCount: number;
}

const kpiCard = (title: string, value: React.ReactNode, valueColor: string) => (
  <div
    style={{
      background: commonConstants.SURFACE,
      border: commonConstants.BORDER,
      borderRadius: '12px',
      padding: '16px',
    }}
  >
    <div style={{ color: commonConstants.MUTED, fontSize: '13px', fontWeight: '500' }}>{title}</div>
    <div
      style={{
        color: valueColor,
        fontSize: '20px',
        fontWeight: '700',
        fontVariantNumeric: 'tabular-nums',
        marginTop: '4px',
      }}
    >
      {value}
    </div>
  </div>
);

export default function EntriesKpiStrip({
  total,
  draftCount,
  postedCount,
  reversedCount,
}: EntriesKpiStripProps) {
  return (
    <div className="grid grid-cols-4 gap-6 mt-6 mb-8">
      {kpiCard('کل اسناد', total, commonConstants.TEXT)}
      {kpiCard('پیش‌نویس', draftCount, commonConstants.ZINC_TEXT)}
      {kpiCard('ثبت‌شده', postedCount, commonConstants.EMERALD_TEXT)}
      {kpiCard('برگشت‌خورده', reversedCount, commonConstants.RED_TEXT)}
    </div>
  );
}
