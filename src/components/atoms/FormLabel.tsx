import type { FormLabelProps, FormLabelVariant } from './FormLabel.types';

const VARIANT_CLASSES: Record<FormLabelVariant, string> = {
  default: 'mb-1 block text-xs font-medium text-slate-600',
  uppercase:
    'mb-1 block text-[11px] font-semibold tracking-wide text-slate-500 uppercase',
  uppercaseMobile:
    'mb-1 block text-[11px] font-semibold text-slate-400 uppercase md:hidden',
};

export function FormLabel({
  htmlFor,
  variant = 'default',
  className = '',
  children,
}: FormLabelProps) {
  return (
    <label
      htmlFor={htmlFor}
      className={`${VARIANT_CLASSES[variant]} ${className}`.trim()}
    >
      {children}
    </label>
  );
}
