import type { CalculationResult, PriceDisplayMode } from '@/lib/types';

export interface KpiCardsProps {
  readonly result: CalculationResult;
  readonly displayMode: PriceDisplayMode;
}
