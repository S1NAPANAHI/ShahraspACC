import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface AuthButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost';
  children: ReactNode;
}

export function AuthButton({ variant = 'primary', children, ...rest }: AuthButtonProps) {
  const styles: Record<string, React.CSSProperties> = {
    primary: { background: '#F59E0B', color: '#09090B' },
    secondary: { background: 'rgba(255,255,255,0.10)', color: '#F1F5F9' },
    ghost: { background: 'transparent', color: '#F1F5F9' },
  };
  return (
    <button
      {...rest}
      className="w-full"
      style={{
        height: 'var(--auth-input-height)',
        borderRadius: 'var(--auth-input-radius)',
        border: 'none',
        cursor: 'pointer',
        ...styles[variant],
      }}
    >
      {children}
    </button>
  );
}

export default AuthButton;
