'use client';

import { X } from 'lucide-react';
import { useEffect } from 'react';
import { Button } from '@/components/atoms/Button';
import { IconBadge } from '@/components/atoms/IconBadge';
import type { ModalDialogProps } from './ModalDialog.types';

export function ModalDialog({
  isOpen,
  titleId,
  title,
  subtitle,
  icon,
  closeAriaLabel,
  onClose,
  subHeader,
  footer,
  children,
}: ModalDialogProps) {
  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className="no-print fixed inset-0 z-50 flex items-end justify-center bg-slate-950/50 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden rounded-t-2xl border border-slate-200 bg-slate-50 shadow-2xl sm:max-h-[90vh] sm:rounded-2xl">
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3.5 sm:px-6 sm:py-4">
          <div className="flex min-w-0 items-center gap-3">
            {icon && (
              <IconBadge variant="dark" size="md" radius="xl" className="shrink-0">
                {icon}
              </IconBadge>
            )}
            <div className="min-w-0">
              <h2
                id={titleId}
                className="truncate text-base font-bold text-slate-950"
              >
                {title}
              </h2>
              {subtitle && (
                <p className="truncate text-xs text-slate-500">{subtitle}</p>
              )}
            </div>
          </div>

          <Button
            variant="iconGhost"
            size="iconSm"
            className="shrink-0"
            onClick={onClose}
            aria-label={closeAriaLabel}
          >
            <X className="h-5 w-5" />
          </Button>
        </div>

        {subHeader}

        <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:space-y-5 sm:p-6">
          {children}
        </div>

        {footer && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-white px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6 sm:py-3.5">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
