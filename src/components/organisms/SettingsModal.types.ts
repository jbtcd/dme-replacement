import type { ReactNode } from 'react';
import type { CalculationResult, CalculatorConfig } from '@/lib/types';

export type SettingsTab = 'prices' | 'discount';

export interface SettingsModalProps {
  readonly isOpen: boolean;
  readonly initialTab?: SettingsTab;
  readonly config: CalculatorConfig;
  readonly result: CalculationResult;
  readonly pricesContent: ReactNode;
  readonly discountContent: ReactNode;
  readonly onReset: () => void;
  readonly onClose: () => void;
}
