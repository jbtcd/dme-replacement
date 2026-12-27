import type { CalculatorConfig } from '@/lib/types';

export interface AdditionalCostsSectionProps {
  readonly config: CalculatorConfig;
  readonly onChange: (next: CalculatorConfig) => void;
  readonly embedded?: boolean;
}
