import React from 'react';

type SurfaceLevel = 'shell' | 'panel' | 'card' | 'solid';

interface GlassPanelProps extends React.HTMLAttributes<HTMLDivElement> {
  as?: 'div' | 'section' | 'article' | 'aside';
  padded?: boolean;
  level?: SurfaceLevel;
}

const surfaceClasses: Record<SurfaceLevel, string> = {
  shell: 'surface-shell rounded-[2rem]',
  panel: 'surface-panel rounded-2xl',
  card: 'surface-card rounded-2xl',
  solid: 'surface-solid rounded-2xl',
};

/** Layered surface — the base panel of the design system. */
export function GlassPanel({
  as: Tag = 'section',
  padded = true,
  level = 'panel',
  className = '',
  children,
  ...rest
}: GlassPanelProps) {
  return (
    <Tag
      className={`${surfaceClasses[level]} ${padded ? 'p-5 sm:p-6 lg:p-8' : ''} ${className}`}
      {...rest}
    >
      {children}
    </Tag>
  );
}
