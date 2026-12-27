import type { ButtonHTMLAttributes } from 'react';

export type ButtonVariant =
  | 'primary'
  | 'primaryDark'
  | 'secondary'
  | 'secondarySoft'
  | 'ghost'
  | 'pill'
  | 'pillActive'
  | 'chip'
  | 'iconGhost'
  | 'iconDanger'
  | 'iconDangerBordered'
  | 'iconCompact'
  | 'iconCompactDanger'
  | 'textDanger'
  | 'textSubtle';

export type ButtonSize = 'xs' | 'sm' | 'md' | 'iconSm' | 'iconMd' | 'none';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  readonly variant?: ButtonVariant;
  readonly size?: ButtonSize;
}
