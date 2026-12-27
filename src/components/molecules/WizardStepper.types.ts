export interface WizardStepperItem<TId extends string = string> {
  readonly id: TId;
  readonly number: number;
  readonly shortLabel: string;
}

export interface WizardStepperProps<TId extends string = string> {
  readonly steps: readonly WizardStepperItem<TId>[];
  readonly activeStepId: TId;
  readonly onSelectStep: (stepId: TId) => void;
  readonly ariaLabel?: string;
}
