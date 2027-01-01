export default function RtlDebug() {
  return (
    <div style={{ padding: '2rem' }}>
      <h1 style={{ fontSize: 'var(--text-h1)' }}>RTL Debug Route</h1>
      <p style={{ marginTop: '1rem', color: 'var(--color-text-secondary)' }}>
        این صفحه برای بررسی RTL و فونت فارسی است.
      </p>
      <div style={{ marginTop: '2rem', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
        <button
          style={{
            padding: '8px 16px',
            background: 'var(--color-primary-500)',
            color: '#fff',
            border: 'none',
            borderRadius: 'var(--radius-sm)',
            cursor: 'pointer',
          }}
        >
          دکمهٔ اصلی
        </button>
        <button
          style={{
            padding: '8px 16px',
            background: 'transparent',
            border: '1px solid var(--color-border-strong)',
            borderRadius: 'var(--radius-sm)',
            cursor: 'pointer',
          }}
        >
          دکمهٔ ثانویه
        </button>
      </div>
      <p
        style={{
          marginTop: '2rem',
          fontSize: 'var(--text-body-sm)',
          color: 'var(--color-text-muted)',
        }}
      >
        اعداد: ۰۱۲۳۴۵۶۷۸۹ — Latin: 0123456789
      </p>
    </div>
  );
}
