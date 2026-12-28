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

  const mobileGridClass =
    steps.length === 3 ? 'grid-cols-3' : 'grid-cols-4';

  return (
    <nav aria-label={ariaLabel}>
      <ol
        className={`grid ${mobileGridClass} gap-1 sm:flex sm:items-center sm:justify-between sm:gap-2`}
      >
        {steps.map((step, index) => {
          const isCurrent = step.id === activeStepId;
          const isPast = index < currentStepIndex;

          return (
            <li
              key={step.id}
              className="flex sm:flex-1 sm:items-center sm:last:flex-none"
            >
              <button
                type="button"
                onClick={() => onSelectStep(step.id)}
                aria-current={isCurrent ? 'step' : undefined}
                className={`group flex w-full flex-col items-center justify-center gap-1 rounded-xl px-1 py-1.5 text-center transition-colors sm:w-auto sm:flex-row sm:gap-2 sm:rounded-none sm:p-0 sm:text-left ${
                  isCurrent
                    ? 'bg-white shadow-2xs ring-1 ring-slate-200/80 sm:bg-transparent sm:shadow-none sm:ring-0'
                    : ''
                }`}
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
                  className={`text-[11px] font-semibold transition-colors sm:text-xs ${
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
