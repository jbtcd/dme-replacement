import type { PriceDisplayMode } from '@/lib/types';

export interface PlannerHeaderProps {
  readonly displayMode: PriceDisplayMode;
  readonly hasCustomSettingsBadge: boolean;
  readonly shareCopied: boolean;
  readonly onDisplayModeChange: (mode: PriceDisplayMode) => void;
  readonly onOpenSettings: () => void;
  readonly onShareLink: () => void;
}
