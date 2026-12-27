import type { ReactNode } from 'react';
import type { FormLabelVariant } from '@/components/atoms/FormLabel.types';

export interface FormFieldProps {
  readonly label: ReactNode;
  readonly htmlFor?: string;
  readonly labelVariant?: FormLabelVariant;
  readonly labelClassName?: string;
  readonly className?: string;
  readonly children: ReactNode;
}
