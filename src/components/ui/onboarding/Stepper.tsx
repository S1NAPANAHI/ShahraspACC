export default function Stepper({
  current,
  total,
  label,
}: {
  current: number;
  total: number;
  label: string;
}) {
  return (
    <div className="flex items-center gap-2">
      {Array.from({ length: total }).map((_, i) => (
        <div
          key={i}
          className={`h-[3px] rounded-full transition-[width] duration-300 ease-out flex-1 ${
            i < current ? 'bg-[var(--color-primary-500)]' : 'bg-[var(--color-neutral-200)]/20'
          }`}
        />
      ))}
      <span className="text-[var(--text-caption)] text-[var(--color-text-muted)] font-medium ms-2">
        {label}
      </span>
    </div>
  );
}
