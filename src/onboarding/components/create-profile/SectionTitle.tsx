export function SectionTitle({ step, children }: { step: string; children: React.ReactNode }) {
  return (
    <h2 className="flex items-center gap-2.5 mb-5">
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-500/15 border border-amber-400/25 text-amber-300 text-xs font-semibold">
        {step}
      </span>
      <span className="text-sm font-semibold text-white">{children}</span>
    </h2>
  );
}
