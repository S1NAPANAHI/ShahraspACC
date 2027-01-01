export default function FeatureItem({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="w-9 h-9 rounded-md bg-white/5 border border-white/10 shrink-0 flex items-center justify-center">
        {icon}
      </div>
      <div>
        <div className="text-[var(--text-body)] text-[var(--color-text-primary)] font-medium">
          {title}
        </div>
        <div className="text-[var(--text-caption)] text-[var(--color-text-secondary)] mt-0.5 leading-[var(--leading-loose)]">
          {description}
        </div>
      </div>
    </div>
  );
}
