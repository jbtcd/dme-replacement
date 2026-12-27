import type { CalculationResult, CalculatorConfig } from '@/lib/types';

export interface PrintSummaryHeaderProps {
  readonly config: CalculatorConfig;
  readonly result: CalculationResult;
}
