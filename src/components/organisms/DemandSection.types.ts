import type { CalculationResult, CalculatorConfig } from '@/lib/types';

export interface DemandSectionProps {
  readonly config: CalculatorConfig;
  readonly result: CalculationResult;
  readonly onChange: (next: CalculatorConfig) => void;
}
