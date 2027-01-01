export default function TextLink({ children, href }: { children: React.ReactNode; href?: string }) {
  return (
    <a
      href={href}
      className="text-[var(--text-caption)] text-[var(--color-text-secondary)] hover:text-[var(--color-primary-500)] underline-offset-4 transition-colors decoration-[var(--color-primary-500)]/30 underline"
    >
      {children}
    </a>
  );
}
