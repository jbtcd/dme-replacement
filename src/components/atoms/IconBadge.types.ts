import type { ReactNode } from 'react';

export type IconBadgeVariant = 'slate' | 'dark' | 'red' | 'emerald';

export type IconBadgeSize = 'sm' | 'md';

export type IconBadgeRadius = 'lg' | 'xl';

export interface IconBadgeProps {
  readonly variant?: IconBadgeVariant;
  readonly size?: IconBadgeSize;
  readonly radius?: IconBadgeRadius;
  readonly className?: string;
  readonly children: ReactNode;
}
