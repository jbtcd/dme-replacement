import type { ReactNode } from 'react';

export interface StepHeaderProps {
  readonly heading: string;
  readonly description: string;
  readonly actions?: ReactNode;
}
