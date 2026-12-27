import type { ProgressBarProps } from './ProgressBar.types';

export function ProgressBar({
  segments,
  heightClassName = 'h-1.5',
  trackClassName = 'bg-slate-100',
  className = '',
  animated = false,
}: ProgressBarProps) {
  const isStacked = segments.length > 1;
  const transitionClass = animated ? 'transition-all' : '';

  return (
    <div
      className={`flex w-full overflow-hidden rounded-full ${heightClassName} ${trackClassName} ${className}`.trim()}
    >
      {segments.map((segment) => {
        if (segment.percent <= 0 && isStacked) {
          return null;
        }
        return (
          <div
            key={segment.id}
            className={`h-full ${isStacked ? '' : 'rounded-full'} ${transitionClass} ${segment.colorClassName}`.trim()}
            style={{ width: `${Math.min(100, Math.max(0, segment.percent))}%` }}
          />
        );
      })}
    </div>
  );
}
