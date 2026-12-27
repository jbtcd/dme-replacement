'use client';

import { Check } from 'lucide-react';
import type { WizardStepperProps } from './WizardStepper.types';

export function WizardStepper<TId extends string = string>({
  steps,
  activeStepId,
  onSelectStep,
  ariaLabel = 'Schritte',
}: WizardStepperProps<TId>) {
  const currentStepIndex = steps.findIndex((step) => step.id === activeStepId);

  return (
    <nav aria-label={ariaLabel}>
      <ol className="flex items-center justify-between gap-2">
        {steps.map((step, index) => {
          const isCurrent = step.id === activeStepId;
          const isPast = index < currentStepIndex;

          return (
            <li
              key={step.id}
              className="flex flex-1 items-center last:flex-none"
            >
              <button
                type="button"
                onClick={() => onSelectStep(step.id)}
                aria-current={isCurrent ? 'step' : undefined}
                className="group inline-flex items-center gap-2 text-left"
              >
                <span
                  className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition-colors ${
                    isCurrent
                      ? 'bg-slate-950 text-white'
                      : isPast
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-slate-200/80 text-slate-500 group-hover:bg-slate-300/80'
                  }`}
                >
                  {isPast ? <Check className="h-3.5 w-3.5" /> : step.number}
                </span>
                <span
                  className={`text-xs font-semibold transition-colors ${
                    isCurrent
                      ? 'text-slate-950'
                      : 'text-slate-400 group-hover:text-slate-700'
                  }`}
                >
                  {step.shortLabel}
                </span>
              </button>

              {index < steps.length - 1 && (
                <div
                  className={`mx-3 hidden h-px flex-1 sm:block ${
                    isPast ? 'bg-emerald-200' : 'bg-slate-200'
                  }`}
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
