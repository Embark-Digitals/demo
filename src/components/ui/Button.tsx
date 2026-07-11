import React from 'react';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  icon?: React.ReactNode;
}

const variants: Record<Variant, string> = {
  primary:
    'bg-brand-blue text-white hover:bg-brand-blue/85 border border-brand-blue/40 shadow-glow',
  secondary: 'bg-white/8 text-text-primary hover:bg-white/14 border border-white/15',
  ghost: 'bg-transparent text-text-secondary hover:bg-white/8 hover:text-text-primary border border-transparent',
  danger: 'bg-brand-red/15 text-brand-red hover:bg-brand-red/25 border border-brand-red/30',
};

export function Button({ variant = 'secondary', icon, className = '', children, ...rest }: ButtonProps) {
  return (
    <button
      type="button"
      className={`transition-soft inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-45 ${variants[variant]} ${className}`}
      {...rest}
    >
      {icon}
      {children}
    </button>
  );
}
