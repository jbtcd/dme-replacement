import type { CalculatorConfig } from '@/lib/types';

export type WizardStepId = 'inventory' | 'goal' | 'result' | 'compare';

export interface WizardStepDefinition {
  readonly id: WizardStepId;
  readonly number: number;
  readonly shortLabel: string;
  readonly heading: string;
  readonly description: string;
}

export interface DmePlannerPageProps {
  readonly initialConfig: CalculatorConfig;
}
