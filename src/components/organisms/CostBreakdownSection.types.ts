import type { CalculationResult, PriceDisplayMode } from '@/lib/types';

export interface CostBreakdownSectionProps {
  readonly result: CalculationResult;
  readonly displayMode: PriceDisplayMode;
}
