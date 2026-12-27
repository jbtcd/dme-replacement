import type { ReactNode } from 'react';
import type { BadgeVariant } from '@/components/atoms/Badge.types';

export interface TabBarItem<TId extends string = string> {
  readonly id: TId;
  readonly label: string;
  readonly icon?: ReactNode;
  readonly badge?: string;
  readonly badgeVariant?: BadgeVariant;
}

export interface TabBarProps<TId extends string = string> {
  readonly tabs: readonly TabBarItem<TId>[];
  readonly activeTab: TId;
  readonly onTabChange: (tabId: TId) => void;
}
