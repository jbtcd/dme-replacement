'use client';

import type { ChoiceCardProps } from './ChoiceCard.types';

export function ChoiceCard({
  title,
  description,
  selected,
  onSelect,
  tabularDescription = true,
}: ChoiceCardProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={`rounded-xl border px-4 py-3 text-left transition-all ${
        selected
          ? 'border-slate-900 bg-slate-900 text-white'
          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
      }`}
    >
      <div className="text-xs font-semibold">{title}</div>
      <div
        className={`mt-0.5 text-[11px] ${tabularDescription ? 'tabular-nums' : ''} ${
          selected ? 'text-slate-300' : 'text-slate-400'
        }`}
      >
        {description}
      </div>
    </button>
  );
}
