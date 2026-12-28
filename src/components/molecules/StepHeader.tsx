import type { StepHeaderProps } from './StepHeader.types';

export function StepHeader({
  heading,
  description,
  actions,
}: StepHeaderProps) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3 pt-1 sm:gap-4 sm:pt-2">
      <div className="min-w-0">
        <h1 className="text-xl font-bold tracking-tight text-slate-950 sm:text-2xl">
          {heading}
        </h1>
        <p className="mt-1 text-xs leading-relaxed text-slate-500 sm:text-sm">
          {description}
        </p>
      </div>

      {actions && (
        <div className="flex w-full items-center gap-2 sm:w-auto">
          {actions}
        </div>
      )}
    </div>
  );
}
