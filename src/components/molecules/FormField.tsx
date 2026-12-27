import { FormLabel } from '@/components/atoms/FormLabel';
import type { FormFieldProps } from './FormField.types';

export function FormField({
  label,
  htmlFor,
  labelVariant = 'default',
  labelClassName = '',
  className = '',
  children,
}: FormFieldProps) {
  return (
    <div className={className}>
      <FormLabel
        htmlFor={htmlFor}
        variant={labelVariant}
        className={labelClassName}
      >
        {label}
      </FormLabel>
      {children}
    </div>
  );
}
