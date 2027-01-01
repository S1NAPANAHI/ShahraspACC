import { cn } from '@/lib/utils';
import ProfileAvatar from './ProfileAvatar';

function getTemplateLabel(template?: string, isDevMode = false) {
  if (isDevMode) return 'توسعه‌دهنده';
  switch (template) {
    case 'minimal':
      return 'حداقل';
    case 'standard':
      return 'استاندارد';
    case 'full':
      return 'کامل';
    default:
      return 'استاندارد';
  }
}

interface ProfileBubbleProps {
  profile?: {
    id: string;
    username: string;
    business_name: string;
    is_dev_mode: boolean;
    coa_template?: string;
  };
  onSelect?: (profile: {
    id: string;
    username: string;
    business_name: string;
    is_dev_mode: boolean;
    coa_template?: string;
  }) => void;
  onCreate?: () => void;
  isSelected?: boolean;
  isCreate?: boolean;
}

export default function ProfileBubble({
  profile,
  onSelect,
  onCreate,
  isSelected = false,
  isCreate = false,
}: ProfileBubbleProps) {
  const label = getTemplateLabel(profile?.coa_template, profile?.is_dev_mode ?? false);

  return (
    <div className="flex flex-col items-center">
      <button
        type="button"
        onClick={() => {
          if (isCreate) {
            onCreate?.();
          } else {
            onSelect?.(profile!);
          }
        }}
        className={cn(
          'flex items-center justify-center',
          'w-32 h-32 md:w-44 md:h-44',
          'rounded-full border-2',
          'bg-[var(--color-landing-surface)] backdrop-blur-xl',
          'shadow-[0_20px_45px_rgba(0,20,70,0.45)]',
          'transition-[transform,background-color,border-color] duration-[var(--duration-fast)]',
          'hover:scale-105 hover:bg-[var(--color-landing-surface-hover)] hover:border-[var(--color-landing-border-hover)]',
          'focus:outline-none focus:ring-4 focus:ring-white/70',
          isSelected ? 'ring-4 ring-white' : '',
          isCreate
            ? 'border-[var(--color-landing-border)] border-dashed'
            : 'border-[var(--color-landing-border)]'
        )}
        aria-label={isCreate ? 'ایجاد پروفایل جدید' : `${profile?.business_name} (${label})`}
      >
        {isCreate ? (
          <div
            aria-hidden="true"
            className="flex h-16 w-16 md:h-20 md:w-20 items-center justify-center rounded-full bg-white/85 text-[#0067C0] shadow-lg"
          >
            <svg
              width="34"
              height="34"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
          </div>
        ) : (
          <ProfileAvatar
            coaTemplate={profile?.coa_template}
            isDevMode={profile?.is_dev_mode}
            iconSize={34}
            className="h-16 w-16 shadow-lg md:h-20 md:w-20"
          />
        )}
      </button>
      <div className="mt-[var(--space-3)] w-36 text-center md:w-48">
        <span
          className="block truncate text-base font-semibold leading-snug text-white drop-shadow-md"
          title={isCreate ? 'پروفایل جدید' : profile?.business_name}
        >
          {isCreate ? 'پروفایل جدید' : profile!.business_name}
        </span>
        {!isCreate && (
          <span className="mt-0.5 block truncate text-sm text-white/85 drop-shadow" title={label}>
            {label}
          </span>
        )}
      </div>
    </div>
  );
}
