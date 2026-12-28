import type { InputDensity, InputFocusTone } from './Input.types';

export type NumberInputWeight = 'medium' | 'semibold';

export interface NumberInputProps {
  readonly id?: string;
  readonly value: number;
  readonly onValueChange: (value: number) => void;
  readonly min?: number;
  readonly max?: number;
  readonly step?: number;
  readonly integer?: boolean;
  readonly focusTone?: InputFocusTone;
  readonly density?: InputDensity;
  readonly fontWeight?: NumberInputWeight;
  readonly title?: string;
  readonly ariaLabel?: string;
  readonly placeholder?: string;
  readonly emptyWhenZero?: boolean;
  readonly disabled?: boolean;
  readonly className?: string;
}
