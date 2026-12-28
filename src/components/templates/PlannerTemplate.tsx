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
    <div className="min-h-screen bg-slate-50/80 pb-32 sm:pb-28 print:min-h-0 print:bg-white print:pb-0">
      {header}

      <main className="no-print mx-auto max-w-4xl space-y-5 px-3 pt-4 sm:space-y-6 sm:px-6 sm:pt-8">
        {stepper}
        {banner}
        {stepHeader}
        {children}
      </main>

      {footer}
      {modal}

      {printContent && (
        <div className="print-only mx-auto max-w-4xl print:max-w-none">
          {printContent}
        </div>
      )}
    </div>
  );
}
