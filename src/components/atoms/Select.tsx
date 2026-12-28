import type { InputFocusTone } from './Input.types';
import type { SelectProps } from './Select.types';

const FOCUS_CLASSES: Record<InputFocusTone, string> = {
  slate: 'focus:border-slate-400 focus:ring-2 focus:ring-slate-100',
  red: 'focus:border-red-500 focus:ring-2 focus:ring-red-100',
};

export function Select({
  options,
  groups,
  focusTone = 'slate',
  className = '',
  ...rest
}: SelectProps) {
  return (
    <select
      className={`h-10 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-base text-slate-900 focus:outline-none sm:h-9 sm:text-sm ${FOCUS_CLASSES[focusTone]} ${className}`.trim()}
      {...rest}
    >
      {groups?.map((group) => (
        <optgroup key={group.label} label={group.label}>
          {group.options.map((option) => (
            <option
              key={option.value}
              value={option.value}
              disabled={option.disabled}
            >
              {option.label}
            </option>
          ))}
        </optgroup>
      ))}
      {options?.map((option) => (
        <option
          key={option.value}
          value={option.value}
          disabled={option.disabled}
        >
          {option.label}
        </option>
      ))}
    </select>
  );
}
