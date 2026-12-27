import type { ButtonProps, ButtonSize, ButtonVariant } from './Button.types';

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'rounded-lg bg-slate-900 text-xs font-semibold text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40',
  primaryDark:
    'rounded-lg bg-slate-950 text-xs font-semibold text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40',
  secondary:
    'rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40',
  secondarySoft:
    'rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 shadow-2xs transition-colors hover:border-slate-400 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40',
  ghost:
    'rounded-lg text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-950',
  pill: 'rounded-full bg-slate-200/70 px-3 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-200 hover:text-slate-900',
  pillActive:
    'rounded-full bg-slate-900 px-3 py-1 text-xs font-medium text-white transition-colors',
  chip: 'rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600 transition-colors hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900',
  iconGhost:
    'rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700',
  iconDanger:
    'rounded-lg text-slate-300 transition-colors hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-30',
  iconDangerBordered:
    'rounded-lg border border-transparent text-slate-400 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-30',
  iconCompact:
    'rounded p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700',
  iconCompactDanger:
    'rounded p-1 text-slate-400 hover:bg-red-100 hover:text-red-600',
  textDanger:
    'text-xs font-medium text-slate-400 transition-colors hover:text-red-600',
  textSubtle:
    'text-xs font-semibold text-slate-600 transition-colors hover:text-slate-950 disabled:cursor-not-allowed disabled:opacity-40',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  xs: 'px-2.5 py-1.5',
  sm: 'h-9 px-3',
  md: 'h-9 px-3.5',
  iconSm: 'h-8 w-8 justify-center',
  iconMd: 'h-9 w-9 justify-center',
  none: '',
};

export function Button({
  variant = 'secondary',
  size = 'none',
  type = 'button',
  className = '',
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex items-center gap-1.5 ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`.trim()}
      {...rest}
    >
      {children}
    </button>
  );
}
