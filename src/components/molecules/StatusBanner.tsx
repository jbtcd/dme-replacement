'use client';

import type { StatusBannerProps } from './StatusBanner.types';

export function StatusBanner({
  message,
  dismissLabel = 'OK',
  onDismiss,
}: StatusBannerProps) {
  return (
    <div
      role="status"
      className="flex items-center justify-between rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-medium text-white"
    >
      <span>{message}</span>
      <button
        type="button"
        onClick={onDismiss}
        className="ml-4 text-slate-400 hover:text-white"
      >
        {dismissLabel}
      </button>
    </div>
  );
}
