import type { PlannerTemplateProps } from './PlannerTemplate.types';

export function PlannerTemplate({
  header,
  stepper,
  banner,
  stepHeader,
  children,
  footer,
  modal,
  printContent,
}: PlannerTemplateProps) {
  return (
    <div className="min-h-screen bg-slate-50/80 pb-28">
      {header}

      <main className="no-print mx-auto max-w-4xl space-y-6 px-4 pt-8 sm:px-6">
        {stepper}
        {banner}
        {stepHeader}
        {children}
      </main>

      {footer}
      {modal}

      {printContent && (
        <div className="print-only mx-auto max-w-4xl space-y-5">
          {printContent}
        </div>
      )}
    </div>
  );
}
