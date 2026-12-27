import type { CheckboxProps } from './Checkbox.types';

export function Checkbox({
  id,
  checked,
  onChange,
  label,
  className = '',
}: CheckboxProps) {
  return (
    <label
      htmlFor={id}
      className={`inline-flex cursor-pointer items-center gap-2 text-xs text-slate-600 select-none hover:text-slate-900 ${className}`.trim()}
    >
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="h-4 w-4 rounded border-slate-300 accent-slate-900"
      />
      <span>{label}</span>
    </label>
  );
}
