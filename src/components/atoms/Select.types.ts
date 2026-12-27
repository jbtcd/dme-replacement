import type { SelectHTMLAttributes } from 'react';
import type { InputFocusTone } from './Input.types';

export interface SelectOption {
  readonly value: string;
  readonly label: string;
  readonly disabled?: boolean;
}

export interface SelectOptionGroup {
  readonly label: string;
  readonly options: readonly SelectOption[];
}

export interface SelectProps
  extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'children'> {
  readonly options?: readonly SelectOption[];
  readonly groups?: readonly SelectOptionGroup[];
  readonly focusTone?: InputFocusTone;
}
