export interface ChoiceCardProps {
  readonly title: string;
  readonly description: string;
  readonly selected: boolean;
  readonly onSelect: () => void;
  readonly tabularDescription?: boolean;
}
