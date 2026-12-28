'use client';

import { Button } from '@/components/atoms/Button';
import type { PresetBarProps } from './PresetBar.types';

export function PresetBar<TId extends string = string>({
  label = 'Vorlage:',
  ariaLabel = 'Szenario-Vorlagen',
  presets,
  activePreset,
  onApplyPreset,
}: PresetBarProps<TId>) {
  return (
    <div
      aria-label={ariaLabel}
      className="no-print flex flex-wrap items-center gap-1.5 sm:gap-2"
    >
      <span className="w-full text-xs font-medium text-slate-400 sm:w-auto">
        {label}
      </span>
      {presets.map((preset) => {
        const isActive = activePreset === preset.id && !preset.disabled;
        return (
          <Button
            key={preset.id}
            variant={isActive ? 'pillActive' : 'pill'}
            className="min-h-8 py-1.5 disabled:cursor-not-allowed disabled:opacity-40 sm:min-h-0 sm:py-1"
            disabled={preset.disabled}
            onClick={() => onApplyPreset(preset.id)}
            title={preset.description}
          >
            {preset.label}
          </Button>
        );
      })}
    </div>
  );
}
