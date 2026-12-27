import type { ChangeEventHandler, ReactNode } from 'react';

export interface CheckboxProps {
  readonly id?: string;
  readonly checked: boolean;
  readonly onChange: ChangeEventHandler<HTMLInputElement>;
  readonly label: ReactNode;
  readonly className?: string;
}
