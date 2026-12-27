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
      className="no-print flex flex-wrap items-center gap-2"
    >
      <span className="text-xs font-medium text-slate-400">{label}</span>
      {presets.map((preset) => {
        const isActive = activePreset === preset.id;
        return (
          <Button
            key={preset.id}
            variant={isActive ? 'pillActive' : 'pill'}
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
