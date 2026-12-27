import type {
  IconBadgeProps,
  IconBadgeRadius,
  IconBadgeSize,
  IconBadgeVariant,
} from './IconBadge.types';

const VARIANT_CLASSES: Record<IconBadgeVariant, string> = {
  slate: 'bg-slate-100 text-slate-700',
  dark: 'bg-slate-900 text-white',
  red: 'bg-red-600 text-white',
  emerald: 'bg-emerald-50 text-emerald-700',
};

const SIZE_CLASSES: Record<IconBadgeSize, string> = {
  sm: 'h-8 w-8',
  md: 'h-9 w-9',
};

const RADIUS_CLASSES: Record<IconBadgeRadius, string> = {
  lg: 'rounded-lg',
  xl: 'rounded-xl',
};

export function IconBadge({
  variant = 'slate',
  size = 'sm',
  radius = 'lg',
  className = '',
  children,
}: IconBadgeProps) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center ${SIZE_CLASSES[size]} ${RADIUS_CLASSES[radius]} ${VARIANT_CLASSES[variant]} ${className}`.trim()}
    >
      {children}
    </span>
  );
}
