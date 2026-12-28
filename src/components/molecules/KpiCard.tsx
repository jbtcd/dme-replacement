import { Card } from '@/components/atoms/Card';
import type { KpiCardProps } from './KpiCard.types';

export function KpiCard({
  variant = 'light',
  label,
  headerMeta,
  value,
  unit,
  footer,
  footerTitle,
  truncateFooter = false,
  progressBar,
  className = '',
}: KpiCardProps) {
  const isDark = variant === 'dark';

  return (
    <Card
      as="div"
      variant={isDark ? 'dark' : 'default'}
      printAvoidBreak
      className={`p-4 sm:p-5 ${className}`.trim()}
    >
      {headerMeta ? (
        <div
          className={`flex items-center justify-between gap-2 text-xs font-medium ${
            isDark ? 'text-slate-400' : 'text-slate-500'
          }`}
        >
          <span>{label}</span>
          <span className="text-slate-400 tabular-nums">{headerMeta}</span>
        </div>
      ) : (
        <div
          className={`text-xs font-medium ${
            isDark ? 'text-slate-400' : 'text-slate-500'
          }`}
        >
          {label}
        </div>
      )}

      {unit ? (
        <div className="mt-1.5 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <span
            className={`text-xl font-bold tracking-tight tabular-nums sm:text-2xl ${
              isDark ? 'text-white' : 'text-slate-950'
            }`}
          >
            {value}
          </span>
          <span className="text-xs text-slate-400">{unit}</span>
        </div>
      ) : (
        <div
          className={`mt-1.5 text-xl font-bold tracking-tight tabular-nums sm:text-2xl ${
            isDark ? 'text-white' : 'text-slate-950'
          }`}
        >
          {value}
        </div>
      )}

      {footer && (
        <div
          className={`mt-2 text-xs tabular-nums ${
            truncateFooter ? 'truncate' : ''
          } ${isDark ? 'text-slate-400' : 'text-slate-500'}`}
          title={footerTitle}
        >
          {footer}
        </div>
      )}

      {progressBar && <div className="mt-3">{progressBar}</div>}
    </Card>
  );
}
