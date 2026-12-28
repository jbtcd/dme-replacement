export interface PresetBarOption<TId extends string = string> {
  readonly id: TId;
  readonly label: string;
  readonly description?: string;
  readonly disabled?: boolean;
}

export interface PresetBarProps<TId extends string = string> {
  readonly label?: string;
  readonly ariaLabel?: string;
  readonly presets: readonly PresetBarOption<TId>[];
  readonly activePreset: TId | null;
  readonly onApplyPreset: (presetId: TId) => void;
}
