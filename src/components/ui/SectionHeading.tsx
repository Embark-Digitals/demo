import React from 'react';

interface SectionHeadingProps {
  title: string;
  kicker?: string;
  description?: string;
  actions?: React.ReactNode;
  level?: 1 | 2 | 3;
}

export function SectionHeading({
  title,
  kicker,
  description,
  actions,
  level = 2,
}: SectionHeadingProps) {
  const Tag = `h${level}` as const;
  return (
    <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
      <div>
        {kicker && (
          <p className="mb-1 text-xs font-semibold uppercase tracking-[0.18em] text-brand-teal">
            {kicker}
          </p>
        )}
        <Tag
          className={
            level === 1 ? 'text-2xl font-semibold sm:text-3xl' : 'text-lg font-semibold sm:text-xl'
          }
        >
          {title}
        </Tag>
        {description && <p className="mt-1 max-w-2xl text-sm text-text-secondary">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
