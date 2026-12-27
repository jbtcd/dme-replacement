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
    <footer className="no-print fixed inset-x-0 bottom-0 z-30 border-t border-slate-200/80 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <button
          type="button"
          onClick={onJumpToResult}
          className="flex items-baseline gap-3 text-left transition-opacity hover:opacity-75"
          title="Zum Ergebnis springen"
        >
          <span className="text-base font-bold text-slate-950 tabular-nums">
            {formatCurrency(primaryTotal)}
          </span>
          <span className="hidden text-xs text-slate-400 tabular-nums sm:inline">
            {primaryTotalLabel} ·{' '}
            {formatInteger(result.counts.totalNewDevices)} Neu ·{' '}
            {formatInteger(result.counts.licensedCount)} Liz. ·{' '}
            {formatPercent(result.counts.coveragePercent)}
          </span>
        </button>

        <div className="flex items-center gap-2">
          {hasPreviousStep && (
            <Button
              variant="ghost"
              size="sm"
              className="font-semibold"
              onClick={onPreviousStep}
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Zurück</span>
            </Button>
          )}

          {hasNextStep ? (
            <Button
              variant="primaryDark"
              className="h-9 px-4"
              onClick={onNextStep}
            >
              <span>Weiter</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          ) : (
            <Button variant="primaryDark" className="h-9 px-4" onClick={onPrint}>
              <Printer className="h-3.5 w-3.5" />
              <span>PDF drucken</span>
            </Button>
          )}
        </div>
      </div>
    </footer>
  );
}
