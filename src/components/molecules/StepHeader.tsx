import type { StepHeaderProps } from './StepHeader.types';

export function StepHeader({
  heading,
  description,
  actions,
}: StepHeaderProps) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 pt-2">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-950">
          {heading}
        </h1>
        <p className="mt-1 text-sm text-slate-500">{description}</p>
      </div>

      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}
