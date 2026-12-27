import type { ProgressBarSegment } from '@/components/atoms/ProgressBar.types';

export interface ComparisonBarLegendItem {
  readonly id: string;
  readonly label: string;
  readonly dotClassName: string;
}

export interface ComparisonBarLine {
  readonly id: string;
  readonly heightClassName: string;
  readonly segments: readonly ProgressBarSegment[];
}

export interface ComparisonBarRow {
  readonly id: string;
  readonly label: string;
  readonly valueLabel: string;
  readonly valueEmphasis?: 'strong' | 'muted';
  readonly bars: readonly ComparisonBarLine[];
}

export interface ComparisonBarChartProps {
  readonly title: string;
  readonly legend: readonly ComparisonBarLegendItem[];
  readonly rows: readonly ComparisonBarRow[];
}
