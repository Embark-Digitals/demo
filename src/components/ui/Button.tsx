import React from 'react';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  icon?: React.ReactNode;
}

const variants: Record<Variant, string> = {
  primary:
    'bg-brand-orange-primary text-white border border-brand-orange-bright/50 hover:bg-brand-orange-bright hover:border-brand-orange-bright shadow-[inset_0_1px_1px_rgba(255,255,255,0.3),0_4px_15px_rgba(234,88,12,0.4)]',
  secondary:
    'bg-surface-raised text-text-primary hover:bg-white/10 border border-white/10 hover:border-white/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_2px_4px_rgba(0,0,0,0.2)]',
  ghost:
    'bg-transparent text-text-secondary hover:bg-white/5 hover:text-text-primary border border-transparent',
  danger:
    'bg-brand-red/10 text-brand-red hover:bg-brand-red/20 border border-brand-red/20 hover:border-brand-red/40',
};

export function Button({
  variant = 'secondary',
  icon,
  className = '',
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type="button"
      className={`transition-soft inline-flex items-center justify-center gap-2 rounded-full px-5 py-2 text-sm font-semibold tracking-wide disabled:cursor-not-allowed disabled:opacity-45 ${variants[variant]} ${className}`}
      {...rest}
    >
      {icon}
      {children}
    </button>
  );
}
