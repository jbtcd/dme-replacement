import type { ReactNode } from 'react';

export interface PlannerTemplateProps {
  readonly header: ReactNode;
  readonly stepper: ReactNode;
  readonly banner?: ReactNode;
  readonly stepHeader?: ReactNode;
  readonly children: ReactNode;
  readonly footer: ReactNode;
  readonly modal?: ReactNode;
  readonly printContent?: ReactNode;
}
