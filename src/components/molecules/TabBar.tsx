'use client';

import { Badge } from '@/components/atoms/Badge';
import type { TabBarProps } from './TabBar.types';

export function TabBar<TId extends string = string>({
  tabs,
  activeTab,
  onTabChange,
}: TabBarProps<TId>) {
  return (
    <div className="flex flex-wrap gap-1 border-b border-slate-200 bg-white px-6 pt-2">
      {tabs.map((tab) => {
        const isActive = tab.id === activeTab;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onTabChange(tab.id)}
            className={`inline-flex items-center gap-1.5 border-b-2 px-3 py-2.5 text-xs font-semibold transition-colors ${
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
