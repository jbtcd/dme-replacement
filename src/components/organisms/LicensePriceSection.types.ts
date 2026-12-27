import type { CalculatorConfig } from '@/lib/types';

export interface LicensePriceSectionProps {
  readonly config: CalculatorConfig;
  readonly onChange: (next: CalculatorConfig) => void;
}
