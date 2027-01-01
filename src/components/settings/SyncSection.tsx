import { RefreshCw } from 'lucide-react';

interface SyncSectionProps {}

export default function SyncSection(_props: SyncSectionProps) {
  return (
    <section dir="rtl" id="settings-sync">
      <div className="space-y-3">
        <div className="flex items-center gap-10 text-right mb-2">
          <RefreshCw className="size-5 shrink-0" style={{ color: '#8E96A8' }} />
          <div className="flex flex-col items-end">
            <h4 className="text-sm font-semibold leading-none" style={{ color: '#F4F5F7', margin: 0 }}>
              همگام‌سازی ابری
            </h4>
            <p className="text-[12px]" style={{ color: '#8E96A8', margin: 0, marginTop: '2px' }}>
              همگام‌سازی ابری (غیرفعال در نسخه ۱ — صرفاً محلی)
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 text-right">
          <span className="size-4 shrink-0 flex flex-col items-center justify-center bg-secondary/20 text-secondary rounded opacity-50">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="2" y="6" width="20" height="12" rx="2" ry="2" />
              <path d="M6 12h4M14 12h4" />
            </svg>
          </span>
          <label
            htmlFor="sync-enabled"
            className="text-xs font-medium"
            style={{ color: 'var(--color-text-secondary)' }}
          >
            همگام‌سازی ابری (غیرفعال در نسخه ۱ — صرفاً محلی)
          </label>
          <span
            className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md"
            style={{
              background: 'rgba(245, 158, 11, 0.12)',
              color: '#F59E0B',
              fontSize: '11px',
              fontWeight: 600,
              border: '1px solid rgba(245, 158, 11, 0.3)',
            }}
          >
            غیرفعال
          </span>
        </div>
        <p className="mt-1 text-[12px]" style={{ color: '#8E96A8' }}>
          تهیه پشتیبان و بازیابی از فایل دیسک در بخش پشتیبان‌گیری در دسترس است.
        </p>
      </div>
    </section>
  );
}
