import type { CalculationResult, PriceDisplayMode } from '@/lib/types';

export interface PlannerFooterProps {
  readonly result: CalculationResult;
  readonly displayMode: PriceDisplayMode;
  readonly hasPreviousStep: boolean;
  readonly hasNextStep: boolean;
  readonly onJumpToResult: () => void;
  readonly onPreviousStep: () => void;
  readonly onNextStep: () => void;
  readonly onPrint: () => void;
}
