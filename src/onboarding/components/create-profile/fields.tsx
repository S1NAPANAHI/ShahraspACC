import type { ReactNode } from 'react';

/**
 * Shared field primitives for the full-screen create-profile window.
 * Inputs are solid white text boxes (Windows 11 style) so they stay
 * legible on the acrylic glass panels floating over the wallpaper.
 */
export const inputClass = (hasError: boolean) =>
  `w-full rounded bg-white px-3 py-2.5 text-neutral-900 shadow-inner outline-none transition placeholder:text-neutral-400 ${
    hasError
      ? 'ring-2 ring-red-400 focus:ring-red-300'
      : 'ring-1 ring-black/10 focus:ring-2 focus:ring-[#4CC2FF]'
  }`;

export function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="mt-1.5 text-xs font-medium text-[#FFC9C9] drop-shadow">
      {message}
    </p>
  );
}

export function EyeToggle({
  visible,
  onToggle,
  label,
}: {
  visible: boolean;
  onToggle: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={label}
      aria-pressed={visible}
      tabIndex={-1}
      className="absolute end-1 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded text-neutral-500 transition-colors hover:text-neutral-800 focus:outline-none focus:text-neutral-800"
    >
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {visible ? (
          <>
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
            <circle cx="12" cy="12" r="3" />
          </>
        ) : (
          <>
            <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a13.16 13.16 0 0 1-1.67 2.68" />
            <path d="M6.61 6.61A13.5 13.5 0 0 0 1 12s4 8 11 8a9.74 9.74 0 0 0 5.39-1.61" />
            <line x1="2" y1="2" x2="22" y2="22" />
            <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
          </>
        )}
      </svg>
    </button>
  );
}

export function SectionTitle({ step, children }: { step: string; children: ReactNode }) {
  return (
    <h2 className="flex items-center gap-2.5 text-base font-bold text-white drop-shadow">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/40 bg-white/20 text-sm font-bold backdrop-blur-md">
        {step}
      </span>
      {children}
    </h2>
  );
}
