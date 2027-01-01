export default function ProductPreview() {
  return (
    <div className="relative w-full h-full" aria-hidden="true">
      <div className="absolute inset-0 blur-[120px] opacity-40">
        <div className="absolute top-1/4 start-1/4 w-64 h-64 rounded-full bg-[var(--color-onboarding-accent-glow)]" />
        <div className="absolute bottom-1/4 end-1/4 w-48 h-48 rounded-full bg-emerald-500/20" />
      </div>
      <div className="absolute top-8 end-8 w-[340px] h-[240px] bg-white/5 backdrop-blur border border-white/10 rounded-2xl shadow-2xl rotate-2 p-4">
        <svg viewBox="0 0 300 200" className="w-full h-full text-[var(--color-onboarding-accent)]">
          <polyline
            points="20,170 60,140 100,150 140,100 180,110 220,70 260,80"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <polygon
            points="20,170 60,140 100,150 140,100 180,110 220,70 260,80 260,190 20,190"
            fill="currentColor"
            opacity={0.08}
          />
        </svg>
      </div>
      <div className="absolute bottom-12 start-8 w-[200px] bg-white/5 backdrop-blur border border-white/10 rounded-xl shadow-xl p-3">
        <div className="text-[var(--text-caption)] text-[var(--color-onboarding-text-secondary)] mb-2">
          KPI
        </div>
        <div className="flex justify-between text-[var(--text-caption)] text-[var(--color-onboarding-text-primary)]">
          <span>درآمد</span>
          <span>۱۲.۴M</span>
        </div>
        <div className="flex justify-between text-[var(--text-caption)] text-[var(--color-onboarding-text-primary)]">
          <span>هزینه</span>
          <span>۸.۱M</span>
        </div>
      </div>
      <div className="absolute bottom-8 end-12 w-[220px] bg-white/5 backdrop-blur border border-white/10 rounded-xl shadow-xl p-3">
        {[1, 2, 3].map(i => (
          <div
            key={i}
            className="flex justify-between text-[var(--text-caption)] text-[var(--color-onboarding-text-secondary)] py-1 border-b border-white/5 last:border-0"
          >
            <span>فاکتور #{i}</span>
            <span>۱,۲۰۰,۰۰۰</span>
          </div>
        ))}
      </div>
    </div>
  );
}
