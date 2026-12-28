import type {
  InputDensity,
  InputFocusTone,
  InputProps,
} from './Input.types';

const FOCUS_CLASSES: Record<InputFocusTone, string> = {
  slate: 'focus:border-slate-400 focus:ring-2 focus:ring-slate-100',
  red: 'focus:border-red-500 focus:ring-2 focus:ring-red-100',
};

const DENSITY_CLASSES: Record<InputDensity, string> = {
  compact: 'px-3 py-2 text-base sm:py-1.5 sm:text-sm',
  default: 'h-10 px-3 text-base sm:h-9 sm:text-sm',
  smallText:
    'h-10 px-3 text-base placeholder:text-slate-400 disabled:bg-slate-100 sm:h-9 sm:text-xs',
};

export function Input({
  focusTone = 'slate',
  density = 'default',
  tabularNums = false,
  className = '',
  ...rest
}: InputProps) {
  const tabularClass = tabularNums ? 'tabular-nums' : '';

  return (
    <input
      className={`w-full rounded-lg border border-slate-200 bg-white text-slate-900 focus:outline-none ${DENSITY_CLASSES[density]} ${FOCUS_CLASSES[focusTone]} ${tabularClass} ${className}`.trim()}
      {...rest}
    />
  );
}
