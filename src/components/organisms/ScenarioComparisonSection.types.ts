import type { PriceDisplayMode, ScenarioSnapshot } from '@/lib/types';

export interface ScenarioComparisonSectionProps {
  readonly snapshots: readonly ScenarioSnapshot[];
  readonly displayMode: PriceDisplayMode;
  readonly onSaveSnapshot: (name: string) => void;
  readonly onDeleteSnapshot: (id: string) => void;
  readonly onLoadSnapshot: (snapshot: ScenarioSnapshot) => void;
  readonly onPopulateStandardPresets: () => void;
}
