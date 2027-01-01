import type { ReactNode } from 'react';

/**
 * Solid template-coloured avatar disc. The same avatar appears small inside
 * the picker bubble and large on the sign-in screen, so a profile keeps one
 * identity across both. Colour comes from the per-template tokens in
 * tokens.css (minimal / standard / full / dev).
 */

const ICON_PATHS: Record<string, ReactNode> = {
  minimal: (
    <>
      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </>
  ),
  standard: (
    <>
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <polyline points="9 22 9 12 15 12 15 22" />
    </>
  ),
  full: (
    <>
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </>
  ),
  dev: (
    <>
      <polyline points="16 18 22 12 16 6" />
      <polyline points="8 6 2 12 8 18" />
    </>
  ),
};

const COLOR_VARS: Record<string, string> = {
  minimal: '--color-template-minimal',
  standard: '--color-template-standard',
  full: '--color-template-full',
  dev: '--color-template-dev',
};

interface ProfileAvatarProps {
  coaTemplate?: string;
  isDevMode?: boolean;
  /** Disc size / ring / shadow classes, e.g. "h-16 w-16 md:h-20 md:w-20". */
  className?: string;
  iconSize?: number;
}

export default function ProfileAvatar({
  coaTemplate,
  isDevMode = false,
  className = '',
  iconSize = 32,
}: ProfileAvatarProps) {
  const key = isDevMode
    ? 'dev'
    : coaTemplate && coaTemplate in ICON_PATHS
      ? coaTemplate
      : 'standard';

  return (
    <div
      aria-hidden="true"
      className={`flex items-center justify-center rounded-full text-white ${className}`}
      style={{ backgroundColor: `var(${COLOR_VARS[key]})` }}
    >
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {ICON_PATHS[key]}
      </svg>
    </div>
  );
}
