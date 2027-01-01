import type { ReactNode } from 'react';

interface AuthAvatarTileProps {
  children?: ReactNode;
}

export function AuthAvatarTile({ children }: AuthAvatarTileProps) {
  return (
    <div
      className="flex items-center justify-center"
      style={{
        width: 'var(--auth-avatar-tile)',
        height: 'var(--auth-avatar-tile)',
        borderRadius: '10px',
        background: '#0B0D11',
        border: '1px solid rgba(255,255,255,0.10)',
        color: '#F1F5F9',
      }}
    >
      {children}
    </div>
  );
}

export default AuthAvatarTile;
