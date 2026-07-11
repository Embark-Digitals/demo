import React from 'react';

interface GlassPanelProps extends React.HTMLAttributes<HTMLDivElement> {
  as?: 'div' | 'section' | 'article' | 'aside';
  padded?: boolean;
}

/** Layered glass surface — the base panel of the design system. */
export function GlassPanel({
  as: Tag = 'section',
  padded = true,
  className = '',
  children,
  ...rest
}: GlassPanelProps) {
  return (
    <Tag
      className={`glass rounded-panel shadow-panel ${padded ? 'p-5 sm:p-6' : ''} ${className}`}
      {...rest}
    >
      {children}
    </Tag>
  );
}
