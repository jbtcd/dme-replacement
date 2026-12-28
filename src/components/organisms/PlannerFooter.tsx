'use client';

import { ArrowLeft, ArrowRight, Printer } from 'lucide-react';
import { Button } from '@/components/atoms/Button';
import { formatCurrency, formatInteger, formatPercent } from '@/lib/format';
import type { PlannerFooterProps } from './PlannerFooter.types';

export function PlannerFooter({
  result,
  displayMode,
  hasPreviousStep,
  hasNextStep,
  onJumpToResult,
  onPreviousStep,
  onNextStep,
  onPrint,
}: PlannerFooterProps) {
  const primaryTotal =
    displayMode === 'gross' ? result.costs.totalGross : result.costs.totalNet;
  const primaryTotalLabel = displayMode === 'gross' ? 'Brutto' : 'Netto';

  return (
    <footer className="no-print fixed inset-x-0 bottom-0 z-30 border-t border-slate-200/80 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-sm">
      <div className="mx-auto flex max-w-4xl items-center justify-between gap-2 px-3 py-2.5 sm:gap-3 sm:px-6 sm:py-3">
        <button
          type="button"
          onClick={onJumpToResult}
          className="flex min-w-0 flex-col text-left transition-opacity hover:opacity-75 sm:flex-row sm:items-baseline sm:gap-3"
          title="Zum Ergebnis springen"
        >
          <span className="truncate text-sm font-bold text-slate-950 tabular-nums sm:text-base">
            {formatCurrency(primaryTotal)}
          </span>
          <span className="truncate text-[11px] text-slate-400 tabular-nums sm:text-xs">
            {primaryTotalLabel} ·{' '}
            {formatInteger(result.counts.totalNewDevices)} Neu ·{' '}
            {formatInteger(result.counts.licensedCount)} Liz.
            {result.counts.targetMembers > 0 && (
              <span className="hidden sm:inline">
                {' '}
                · {formatPercent(result.counts.coveragePercent)}
              </span>
            )}
          </span>
        </button>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {hasPreviousStep && (
            <Button
              variant="ghost"
              size="sm"
              className="px-2.5 font-semibold sm:px-3"
              onClick={onPreviousStep}
              aria-label="Vorheriger Schritt"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden min-[380px]:inline">Zurück</span>
            </Button>
          )}

          {hasNextStep ? (
            <Button
              variant="primaryDark"
              className="h-9 px-3.5 sm:px-4"
              onClick={onNextStep}
            >
              <span>Weiter</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          ) : (
            <Button
              variant="primaryDark"
              className="h-9 px-3.5 sm:px-4"
              onClick={onPrint}
            >
              <Printer className="h-3.5 w-3.5" />
              <span>PDF</span>
              <span className="hidden sm:inline">drucken</span>
            </Button>
          )}
        </div>
      </div>
    </footer>
  );
}
