import { IconBadge } from '@/components/atoms/IconBadge';
import type { SectionHeaderProps } from './SectionHeader.types';

export function SectionHeader({
  title,
  description,
  headingLevel = 'h2',
  icon,
  iconVariant = 'slate',
  iconSize = 'sm',
  rightSlot,
  bordered = true,
  className = '',
}: SectionHeaderProps) {
  const headingClass =
    headingLevel === 'h2'
      ? 'text-base font-semibold text-slate-900'
      : 'text-sm font-semibold text-slate-900';

  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-3 ${
        bordered ? 'border-b border-slate-100 px-5 py-4' : ''
      } ${className}`.trim()}
    >
      <div className="flex items-center gap-2.5">
        {icon && (
          <IconBadge variant={iconVariant} size={iconSize}>
            {icon}
          </IconBadge>
        )}
        <div>
          {headingLevel === 'h2' ? (
            <h2 className={headingClass}>{title}</h2>
          ) : (
            <h3 className={headingClass}>{title}</h3>
          )}
          {description && (
            <p className="text-xs text-slate-500">{description}</p>
          )}
        </div>
      </div>
      {rightSlot}
    </div>
  );
}
