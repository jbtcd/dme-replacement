export interface SegmentedControlOption<TValue extends string = string> {
  readonly value: TValue;
  readonly label: string;
}

export type SegmentedControlVariant = 'compact' | 'bordered' | 'fullWidth';

export interface SegmentedControlProps<TValue extends string = string> {
  readonly value: TValue;
  readonly options: readonly SegmentedControlOption<TValue>[];
  readonly onChange: (value: TValue) => void;
  readonly variant?: SegmentedControlVariant;
  readonly ariaLabel?: string;
  readonly className?: string;
}
