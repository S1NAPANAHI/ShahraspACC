export default function Badge({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[var(--text-caption)] font-medium border border-white/20 bg-white/5 text-[var(--color-onboarding-text-secondary)]">
      {children}
    </span>
  );
}
