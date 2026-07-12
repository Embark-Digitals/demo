import React from 'react';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  icon?: React.ReactNode;
}

const variants: Record<Variant, string> = {
  primary:
    'bg-brand-blue/15 text-brand-blue border border-brand-blue/30 hover:bg-brand-blue/25 hover:border-brand-blue/50 shadow-[0_0_15px_rgba(56,189,248,0.15)]',
  secondary: 
    'bg-white/5 text-text-primary hover:bg-white/10 border border-white/10 hover:border-white/20',
  ghost: 
    'bg-transparent text-text-secondary hover:bg-white/5 hover:text-text-primary border border-transparent',
  danger: 
    'bg-brand-red/10 text-brand-red hover:bg-brand-red/20 border border-brand-red/20 hover:border-brand-red/40',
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
