import type { EmptyStateProps } from './EmptyState.types';

export function EmptyState({
  title,
  description,
  compact = false,
  className = '',
}: EmptyStateProps) {
  if (compact) {
    return (
      <div
        className={`px-5 py-6 text-center text-xs text-slate-500 ${className}`.trim()}
      >
        {title}
      </div>
    );
  }

  return (
    <div className={`px-6 py-14 text-center ${className}`.trim()}>
      <p className="text-sm font-medium text-slate-700">{title}</p>
      {description && (
        <p className="mx-auto mt-1 max-w-md text-xs text-slate-400">
          {description}
        </p>
      )}
    </div>
  );
}
