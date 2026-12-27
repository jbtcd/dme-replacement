import type { ReactNode } from 'react';
import type {
  IconBadgeSize,
  IconBadgeVariant,
} from '@/components/atoms/IconBadge.types';

export type SectionHeaderHeadingLevel = 'h2' | 'h3';

export interface SectionHeaderProps {
  readonly title: string;
  readonly description?: string;
  readonly headingLevel?: SectionHeaderHeadingLevel;
  readonly icon?: ReactNode;
  readonly iconVariant?: IconBadgeVariant;
  readonly iconSize?: IconBadgeSize;
  readonly rightSlot?: ReactNode;
  readonly bordered?: boolean;
  readonly className?: string;
}
