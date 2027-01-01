export default function AboutSection() {
  return (
    <section dir="rtl" id="settings-about">
      <div className="space-y-3">
        <div className="flex items-center gap-10 text-right mb-2">
          <svg
            className="size-5 shrink-0"
            style={{ color: '#F59E0B' }}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="10" />
            <path d="M12 2a10 10 0 0 0-9.95 9.95l12 12a10 10 0 0 0 9.95-9.95M12 22V4M4 12H22" />
          </svg>
          <div className="flex flex-col items-end">
            <h4 className="text-sm font-semibold leading-none" style={{ color: '#F4F5F7', margin: 0 }}>
              اطلاعات سیستم و نسخه
            </h4>
            <p className="text-[12px]" style={{ color: '#8E96A8', margin: 0, marginTop: '2px' }}>
              نسخه، مجوز، دیتابیس و پلتفرم اجرا
            </p>
          </div>
        </div>

        <div
          className="info-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: '160px 1fr',
            gap: '12px 16px',
            textAlign: 'right',
            alignItems: 'center',
            width: '100%',
            maxWidth: '560px',
            marginInlineStart: 'auto',
          }}
        >
          <div className="info-label" style={{ color: '#8E96A8', fontSize: '13px' }}>
            نسخه برنامه
          </div>
          <div className="info-value" style={{ color: '#F4F5F7', fontSize: '14px', fontWeight: 500, textAlign: 'right' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '2px 8px', borderRadius: 6, background: 'rgba(245,158,11,0.12)', color: '#F59E0B', fontSize: '12px', fontWeight: 700 }}>
              <bdi dir="ltr">0.1.0</bdi>
            </span>
          </div>
          <div className="info-label" style={{ color: '#8E96A8', fontSize: '13px' }}>
            مجوز
          </div>
          <div className="info-value" style={{ color: '#F4F5F7', fontSize: '14px', fontWeight: 500, textAlign: 'right' }}>
            <bdi dir="ltr">MIT OR Apache-2.0</bdi>
          </div>
          <div className="info-label" style={{ color: '#8E96A8', fontSize: '13px' }}>
            دیتابیس
          </div>
          <div className="info-value" style={{ color: '#F4F5F7', fontSize: '14px', fontWeight: 500, textAlign: 'right' }}>
            SQLite (فایل محلی واحد)
          </div>
          <div className="info-label" style={{ color: '#8E96A8', fontSize: '13px' }}>
            پلتفرم
          </div>
          <div className="info-value" style={{ color: '#F4F5F7', fontSize: '14px', fontWeight: 500, textAlign: 'right' }}>
            <bdi dir="ltr">Tauri 2 · Windows</bdi>
          </div>
        </div>

        <p className="mt-4 text-[12px]" style={{ color: '#8E96A8', lineHeight: 1.6 }}>
          SHAHRASP یک برنامه حسابداری دسکتاپ، محلی و خصوصی است؛ هیچ داده‌ای خارج از دستگاه شما
          ارسال نمی‌شود.
        </p>
      </div>
    </section>
  );
}
