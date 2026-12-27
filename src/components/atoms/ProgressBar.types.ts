export interface ProgressBarSegment {
  readonly id: string;
  readonly percent: number;
  readonly colorClassName: string;
}

export interface ProgressBarProps {
  readonly segments: readonly ProgressBarSegment[];
  readonly heightClassName?: string;
  readonly trackClassName?: string;
  readonly className?: string;
  readonly animated?: boolean;
}
