import type { CardProps, CardRadius, CardVariant } from './Card.types';

const RADIUS_CLASSES: Record<CardRadius, string> = {
  lg: 'rounded-lg',
  xl: 'rounded-xl',
  '2xl': 'rounded-2xl',
};

const VARIANT_CLASSES: Record<CardVariant, string> = {
  default: 'border border-slate-200/90 bg-white',
  subtle: 'border border-slate-200 bg-white shadow-xs',
  embedded: 'border border-slate-200 bg-white',
  dark: 'border border-slate-900 bg-slate-900 text-white',
};

export function Card({
  as = 'section',
  radius = '2xl',
  variant = 'default',
  divided = false,
  overflowHidden = false,
  noPrint = false,
  printAvoidBreak = false,
  ariaLabel,
  className = '',
  children,
}: CardProps) {
  const classes = [
    noPrint ? 'no-print' : '',
    printAvoidBreak ? 'print-avoid-break' : '',
    overflowHidden ? 'overflow-hidden' : '',
    divided ? 'divide-y divide-slate-100' : '',
    RADIUS_CLASSES[radius],
    VARIANT_CLASSES[variant],
    className,
  ]
    .filter(Boolean)
    .join(' ');

  if (as === 'div') {
    return (
      <div aria-label={ariaLabel} className={classes}>
        {children}
      </div>
    );
  }

  return (
    <section aria-label={ariaLabel} className={classes}>
      {children}
    </section>
  );
}
