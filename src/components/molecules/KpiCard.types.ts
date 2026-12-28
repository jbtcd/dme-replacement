import type { ReactNode } from 'react';

export type KpiCardVariant = 'dark' | 'light';

export interface KpiCardProps {
  readonly variant?: KpiCardVariant;
  readonly label: string;
  readonly headerMeta?: ReactNode;
  readonly value: string;
  readonly unit?: string;
  readonly footer?: ReactNode;
  readonly footerTitle?: string;
  readonly truncateFooter?: boolean;
  readonly progressBar?: ReactNode;
  readonly className?: string;
}
