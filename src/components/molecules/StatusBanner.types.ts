export interface StatusBannerProps {
  readonly message: string;
  readonly dismissLabel?: string;
  readonly onDismiss: () => void;
}
