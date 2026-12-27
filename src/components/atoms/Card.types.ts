import type { ReactNode } from 'react';

export type CardElement = 'section' | 'div';

export type CardRadius = 'lg' | 'xl' | '2xl';

export type CardVariant = 'default' | 'subtle' | 'dark' | 'embedded';

export interface CardProps {
  readonly as?: CardElement;
  readonly radius?: CardRadius;
  readonly variant?: CardVariant;
  readonly divided?: boolean;
  readonly overflowHidden?: boolean;
  readonly noPrint?: boolean;
  readonly printAvoidBreak?: boolean;
  readonly ariaLabel?: string;
  readonly className?: string;
  readonly children: ReactNode;
}
