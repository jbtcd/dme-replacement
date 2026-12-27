import { ProgressBar } from '@/components/atoms/ProgressBar';
import type { ComparisonBarChartProps } from './ComparisonBarChart.types';

export function ComparisonBarChart({
  title,
  legend,
  rows,
}: ComparisonBarChartProps) {
  return (
    <div className="print-avoid-break space-y-4">
      <div className="flex items-center justify-between text-xs">
        <span className="font-semibold text-slate-900">{title}</span>
        <div className="flex items-center gap-3 text-[11px] text-slate-400">
          {legend.map((item) => (
            <span key={item.id} className="inline-flex items-center gap-1.5">
              <span className={`h-2 w-2 rounded-full ${item.dotClassName}`} />
              {item.label}
            </span>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {rows.map((row) => (
          <div key={row.id} className="space-y-1.5">
            <div className="flex items-baseline justify-between gap-2 text-xs">
              <span className="truncate font-medium text-slate-700">
                {row.label}
              </span>
              <span
                className={`shrink-0 tabular-nums ${
                  row.valueEmphasis === 'muted'
                    ? 'text-slate-500'
                    : 'font-semibold text-slate-950'
                }`}
              >
                {row.valueLabel}
              </span>
            </div>

            {row.bars.length === 1 && row.bars[0] ? (
              <ProgressBar
                segments={row.bars[0].segments}
                heightClassName={row.bars[0].heightClassName}
              />
            ) : (
              <div className="space-y-1">
                {row.bars.map((bar) => (
                  <ProgressBar
                    key={bar.id}
                    segments={bar.segments}
                    heightClassName={bar.heightClassName}
                  />
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
