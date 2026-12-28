'use client';

import { Badge } from '@/components/atoms/Badge';
import type { TabBarProps } from './TabBar.types';

export function TabBar<TId extends string = string>({
  tabs,
  activeTab,
  onTabChange,
}: TabBarProps<TId>) {
  return (
    <div className="flex flex-nowrap gap-1 overflow-x-auto border-b border-slate-200 bg-white px-4 pt-2 sm:px-6">
      {tabs.map((tab) => {
        const isActive = tab.id === activeTab;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onTabChange(tab.id)}
            className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap border-b-2 px-3 py-2.5 text-xs font-semibold transition-colors ${
              isActive
                ? 'border-red-600 text-red-700'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
            {tab.badge && (
              <Badge
                variant={tab.badgeVariant ?? 'neutralCount'}
                shape="pill"
                size="xs"
              >
                {tab.badge}
              </Badge>
            )}
          </button>
        );
      })}
    </div>
  );
}
