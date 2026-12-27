import type { ReactNode } from 'react';

export type BadgeVariant =
  | 'slate'
  | 'emerald'
  | 'emeraldStrong'
  | 'blue'
  | 'amber'
  | 'neutralCount';

export type BadgeShape = 'rounded' | 'pill';

export type BadgeSize = 'xs' | 'sm' | 'md';

export interface BadgeProps {
  readonly variant?: BadgeVariant;
  readonly shape?: BadgeShape;
  readonly size?: BadgeSize;
  readonly tabularNums?: boolean;
  readonly className?: string;
  readonly children: ReactNode;
}
