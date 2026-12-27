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
}: KpiCardProps) {
  const isDark = variant === 'dark';

  return (
    <Card
      as="div"
      variant={isDark ? 'dark' : 'default'}
      printAvoidBreak
      className="p-5"
    >
      {headerMeta ? (
        <div
          className={`flex items-center justify-between text-xs font-medium ${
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
        <div className="mt-1.5 flex items-baseline gap-2">
          <span
            className={`text-2xl font-bold tracking-tight tabular-nums ${
              isDark ? 'text-white' : 'text-slate-950'
            }`}
          >
            {value}
          </span>
          <span className="text-xs text-slate-400">{unit}</span>
        </div>
      ) : (
        <div
          className={`mt-1.5 text-2xl font-bold tracking-tight tabular-nums ${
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
