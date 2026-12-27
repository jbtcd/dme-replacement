import type { ReactNode } from 'react';

export interface FormRowSectionProps {
  readonly title: string;
  readonly description: string;
  readonly statusBadge?: ReactNode;
  readonly contentClassName?: string;
  readonly children: ReactNode;
}
