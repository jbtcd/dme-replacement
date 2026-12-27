export interface SnapshotToolbarProps {
  readonly count: number;
  readonly maxCount: number;
  readonly onSave: (name: string) => void;
  readonly onPopulatePresets: () => void;
}
