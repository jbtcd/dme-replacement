import type { ReactNode } from 'react';

export type FormLabelVariant = 'default' | 'uppercase' | 'uppercaseMobile';

export interface FormLabelProps {
  readonly htmlFor?: string;
  readonly variant?: FormLabelVariant;
  readonly className?: string;
  readonly children: ReactNode;
}
