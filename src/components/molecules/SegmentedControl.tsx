'use client';

import type {
  SegmentedControlProps,
  SegmentedControlVariant,
} from './SegmentedControl.types';

const CONTAINER_CLASSES: Record<SegmentedControlVariant, string> = {
  compact: 'inline-flex rounded-lg bg-slate-100 p-0.5 text-xs',
  bordered:
    'inline-flex h-9 rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-xs',
  fullWidth:
    'grid h-9 grid-cols-2 rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-xs',
};

const BUTTON_CLASSES: Record<SegmentedControlVariant, string> = {
  compact: 'rounded-md px-2.5 py-1 font-medium transition-colors',
  bordered: 'rounded-md px-3 font-semibold transition-colors',
  fullWidth: 'rounded-md font-semibold transition-colors',
};

const INACTIVE_TEXT_CLASSES: Record<SegmentedControlVariant, string> = {
  compact: 'text-slate-500 hover:text-slate-900',
  bordered: 'text-slate-500 hover:text-slate-900',
  fullWidth: 'text-slate-600 hover:text-slate-900',
};

export function SegmentedControl<TValue extends string = string>({
  value,
  options,
  onChange,
  variant = 'compact',
  ariaLabel,
  className = '',
}: SegmentedControlProps<TValue>) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={`${CONTAINER_CLASSES[variant]} ${className}`.trim()}
    >
      {options.map((option) => {
        const isActive = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            className={`${BUTTON_CLASSES[variant]} ${
              isActive
                ? 'bg-white text-slate-950 shadow-2xs'
                : INACTIVE_TEXT_CLASSES[variant]
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
