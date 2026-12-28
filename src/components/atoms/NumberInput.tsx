'use client';

import type { ChangeEvent } from 'react';
import { Input } from './Input';
import type { NumberInputProps, NumberInputWeight } from './NumberInput.types';

const WEIGHT_CLASSES: Record<NumberInputWeight, string> = {
  medium: 'font-medium',
  semibold: 'font-semibold',
};

export function NumberInput({
  id,
  value,
  onValueChange,
  min = 0,
  max,
  step = 1,
  integer = false,
  focusTone = 'slate',
  density = 'default',
  fontWeight = 'semibold',
  title,
  ariaLabel,
  placeholder,
  emptyWhenZero = false,
  disabled,
  className = '',
}: NumberInputProps) {
  const handleChange = (event: ChangeEvent<HTMLInputElement>): void => {
    const raw = event.target.value.trim();
    if (raw === '') {
      onValueChange(min);
      return;
    }
    const parsed = Number(raw) || 0;
    const normalized = integer ? Math.round(parsed) : parsed;
    const lowerBounded = Math.max(min, normalized);
    const bounded =
      max !== undefined ? Math.min(max, lowerBounded) : lowerBounded;
    onValueChange(bounded);
  };

  return (
    <Input
      id={id}
      type="number"
      min={min}
      max={max}
      step={step}
      value={emptyWhenZero && value === 0 ? '' : value}
      placeholder={placeholder}
      onChange={handleChange}
      focusTone={focusTone}
      density={density}
      tabularNums
      title={title}
      aria-label={ariaLabel}
      disabled={disabled}
      className={`${WEIGHT_CLASSES[fontWeight]} ${className}`.trim()}
    />
  );
}
