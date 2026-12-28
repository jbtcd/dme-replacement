import type {
  CalculationResult,
  CalculatorConfig,
  ScenarioSnapshot,
} from '@/lib/types';

export interface PrintReportProps {
  readonly config: CalculatorConfig;
  readonly result: CalculationResult;
  readonly snapshots: readonly ScenarioSnapshot[];
  readonly showComparison: boolean;
  readonly showLegalNotice: boolean;
}
