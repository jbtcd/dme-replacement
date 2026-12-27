import type { InputHTMLAttributes } from 'react';

export type InputFocusTone = 'slate' | 'red';

export type InputDensity = 'compact' | 'default' | 'smallText';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  readonly focusTone?: InputFocusTone;
  readonly density?: InputDensity;
  readonly tabularNums?: boolean;
}
