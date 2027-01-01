/**
 * Compact uniform profile tile for Screen 1 (profile chooser).
 *
 * 96x96 outlined dark surface tile: 48px avatar (AuthAvatarTile wrapping
 * ProfileAvatar at iconSize 24), a 2-line profile name, a subtitle, and an
 * optional lock badge for protected profiles. Tiles are never disabled —
 * interaction goes through onClick. Kept under the god-module gate
 * (<=300 lines, <=5 named exports).
 */

import { Lock } from 'lucide-react';
import AuthAvatarTile from './AuthAvatarTile';
import ProfileAvatar from './ProfileAvatar';

interface AuthProfileTileProfile {
  name: string;
  subtitle: string;
  protected?: boolean;
}

interface AuthProfileTileProps {
  profile: AuthProfileTileProfile;
  onClick: () => void;
}

const TILE_STYLE: React.CSSProperties = {
  width: 96,
  height: 96,
  borderRadius: 'var(--auth-input-radius)',
  background: '#121418',
};

export function AuthProfileTile({ profile, onClick }: AuthProfileTileProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={profile.name}
      className="flex flex-col items-center gap-[var(--space-2)] border border-white/10 hover:border-white/20 hover:-translate-y-1 outline-none focus-visible:ring-2 focus-visible:ring-white/20 active:scale-95 transition-[border-color,transform] duration-[150ms] overflow-hidden"
      style={TILE_STYLE}
    >
      <div className="relative flex items-center justify-center">
        <AuthAvatarTile>
          <ProfileAvatar iconSize={24} className="h-12 w-12" />
        </AuthAvatarTile>
        {profile.protected && (
          <div className="absolute bottom-0 right-0 m-1" aria-hidden="true">
            <Lock size={12} strokeWidth={1.5} className="text-white/60" />
          </div>
        )}
      </div>
      <span
        className="text-sm font-medium text-white text-center"
        style={{ display: 'block', maxWidth: '84px', maxHeight: '40px', overflow: 'hidden' }}
        title={profile.name}
      >
        {profile.name}
      </span>
      <span className="text-xs text-zinc-500 text-center" title={profile.subtitle}>
        {profile.subtitle}
      </span>
    </button>
  );
}

export default AuthProfileTile;
