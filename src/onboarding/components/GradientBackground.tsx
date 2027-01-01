import { cn } from '@/lib/utils';

interface Props {
  className?: string;
}

export default function GradientBackground({ className }: Props) {
  return (
    <div
      className={cn('fixed inset-0 -z-10', className)}
      aria-hidden="true"
      style={{
        background: `
          radial-gradient(ellipse 80% 50% at 50% -20%, var(--color-landing-indigo), transparent 70%),
          radial-gradient(ellipse 60% 40% at 100% 100%, var(--color-landing-bronze), transparent 60%),
          var(--color-landing-charcoal)
        `,
      }}
    >
      {/* Noise overlay */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `
            url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")
          `,
          animation: 'noise-shift 20s linear infinite',
        }}
      />
    </div>
  );
}
