import type {
  BadgeProps,
  BadgeShape,
  BadgeSize,
  BadgeVariant,
} from './Badge.types';

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  slate: 'bg-slate-100 text-slate-500',
  emerald: 'bg-emerald-50 text-emerald-700',
  emeraldStrong: 'bg-emerald-100 text-emerald-800',
  blue: 'bg-blue-50 text-blue-700',
  amber: 'bg-amber-50 text-amber-800',
  neutralCount: 'bg-slate-200 text-slate-700',
};

const SHAPE_CLASSES: Record<BadgeShape, string> = {
  rounded: 'rounded-md',
  pill: 'rounded-full',
};

const SIZE_CLASSES: Record<BadgeSize, string> = {
  xs: 'px-1.5 py-0.5 text-[10px] font-bold',
  sm: 'px-2 py-0.5 text-[11px] font-medium',
  md: 'inline-flex h-9 items-center rounded-lg px-3 text-xs font-semibold',
};

export function Badge({
  variant = 'slate',
  shape = 'rounded',
  size = 'sm',
  tabularNums = false,
  className = '',
  children,
}: BadgeProps) {
  const shapeClass = size === 'md' ? '' : SHAPE_CLASSES[shape];
  const tabularClass = tabularNums ? 'tabular-nums' : '';

  return (
    <span
      className={`inline-flex items-center ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${shapeClass} ${tabularClass} ${className}`.trim()}
    >
      {children}
    </span>
  );
}
