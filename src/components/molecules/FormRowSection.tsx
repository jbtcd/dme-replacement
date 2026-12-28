import type { FormRowSectionProps } from './FormRowSection.types';

export function FormRowSection({
  title,
  description,
  statusBadge,
  contentClassName = 'md:col-span-7',
  children,
}: FormRowSectionProps) {
  return (
    <div className="grid grid-cols-1 gap-4 p-4 sm:p-6 md:grid-cols-12 md:items-start">
      <div className="md:col-span-5">
        <h3 className="text-sm font-semibold text-slate-950">{title}</h3>
        <p className="mt-1 text-xs leading-relaxed text-slate-500">
          {description}
        </p>
        {statusBadge && <div className="mt-2.5">{statusBadge}</div>}
      </div>

      <div className={contentClassName}>{children}</div>
    </div>
  );
}
