import type { ReactNode } from 'react';

export interface ModalDialogProps {
  readonly isOpen: boolean;
  readonly titleId: string;
  readonly title: string;
  readonly subtitle?: string;
  readonly icon?: ReactNode;
  readonly closeAriaLabel: string;
  readonly onClose: () => void;
  readonly subHeader?: ReactNode;
  readonly footer?: ReactNode;
  readonly children: ReactNode;
}
