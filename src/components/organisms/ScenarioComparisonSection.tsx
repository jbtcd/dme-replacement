'use client';

import { ArrowDownToLine, Trash2 } from 'lucide-react';
import { Button } from '@/components/atoms/Button';
import { Card } from '@/components/atoms/Card';
import { ComparisonBarChart } from '@/components/molecules/ComparisonBarChart';
import type {
  ComparisonBarLegendItem,
  ComparisonBarRow,
} from '@/components/molecules/ComparisonBarChart.types';
import { EmptyState } from '@/components/molecules/EmptyState';
import { SnapshotToolbar } from '@/components/molecules/SnapshotToolbar';
import { calculateDmePlan } from '@/lib/calculator';
import { formatCurrency, formatInteger, formatPercent } from '@/lib/format';
import type { ScenarioComparisonSectionProps } from './ScenarioComparisonSection.types';

const MAX_SNAPSHOTS = 3;

const COST_LEGEND: readonly ComparisonBarLegendItem[] = [
  { id: 'gross', label: 'Brutto', dotClassName: 'bg-slate-900' },
  { id: 'net', label: 'Netto', dotClassName: 'bg-slate-300' },
] as const;

const DEVICE_LEGEND: readonly ComparisonBarLegendItem[] = [
  { id: 'new', label: 'Neu', dotClassName: 'bg-blue-600' },
  { id: 'license', label: 'Lizenz', dotClassName: 'bg-emerald-500' },
] as const;

export function ScenarioComparisonSection({
  snapshots,
  displayMode,
  onSaveSnapshot,
  onDeleteSnapshot,
  onLoadSnapshot,
  onPopulateStandardPresets,
}: ScenarioComparisonSectionProps) {
  const visibleSnapshots = snapshots.slice(0, MAX_SNAPSHOTS);
  const evaluatedSnapshots = visibleSnapshots.map((snapshot) => ({
    snapshot,
    result: calculateDmePlan(snapshot.config),
  }));

  const maxGrossCost = Math.max(
    1,
    ...evaluatedSnapshots.map((entry) => entry.result.costs.totalGross),
  );
  const maxDevices = Math.max(
    1,
    ...evaluatedSnapshots.map((entry) => entry.result.counts.totalFleetCount),
  );
  const minPrimaryCost =
    evaluatedSnapshots.length > 0
      ? Math.min(
          ...evaluatedSnapshots.map((entry) =>
            displayMode === 'gross'
              ? entry.result.costs.totalGross
              : entry.result.costs.totalNet,
          ),
        )
      : 0;

  const costRows: readonly ComparisonBarRow[] = evaluatedSnapshots.map(
    ({ snapshot, result }) => ({
      id: snapshot.id,
      label: snapshot.name,
      valueLabel: formatCurrency(result.costs.totalGross),
      valueEmphasis: 'strong',
      bars: [
        {
          id: 'gross',
          heightClassName: 'h-2',
          segments: [
            {
              id: 'gross',
              percent: Math.max(
                2,
                (result.costs.totalGross / maxGrossCost) * 100,
              ),
              colorClassName: 'bg-slate-900',
            },
          ],
        },
        {
          id: 'net',
          heightClassName: 'h-1.5',
          segments: [
            {
              id: 'net',
              percent: Math.max(2, (result.costs.totalNet / maxGrossCost) * 100),
              colorClassName: 'bg-slate-300',
            },
          ],
        },
      ],
    }),
  );

  const deviceRows: readonly ComparisonBarRow[] = evaluatedSnapshots.map(
    ({ snapshot, result }) => ({
      id: snapshot.id,
      label: snapshot.name,
      valueLabel: `${formatInteger(result.counts.totalNewDevices)} neu · ${formatInteger(result.counts.retainedCount)} Bestand`,
      valueEmphasis: 'muted',
      bars: [
        {
          id: 'devices',
          heightClassName: 'h-3',
          segments: [
            {
              id: 'new',
              percent: (result.counts.totalNewDevices / maxDevices) * 100,
              colorClassName: 'bg-blue-600',
            },
            {
              id: 'retained',
              percent: (result.counts.retainedCount / maxDevices) * 100,
              colorClassName: 'bg-emerald-500',
            },
          ],
        },
      ],
    }),
  );

  return (
    <Card overflowHidden>
      <SnapshotToolbar
        count={visibleSnapshots.length}
        maxCount={MAX_SNAPSHOTS}
        onSave={onSaveSnapshot}
        onPopulatePresets={onPopulateStandardPresets}
      />

      {evaluatedSnapshots.length === 0 ? (
        <EmptyState
          title="Noch keine Varianten gespeichert"
          description="Speichere deine aktuelle Planung oben als Variante (maximal 3) oder lade mit einem Klick 3 Standard-Presets zum direkten Vergleich."
        />
      ) : (
        <div className="divide-y divide-slate-100">
          <div className="grid grid-cols-1 gap-6 p-4 sm:gap-8 sm:p-6 md:grid-cols-2">
            <ComparisonBarChart
              title="Kosten (Brutto & Netto)"
              legend={COST_LEGEND}
              rows={costRows}
            />
            <ComparisonBarChart
              title="Geräte (Neu vs. Lizenz)"
              legend={DEVICE_LEGEND}
              rows={deviceRows}
            />
          </div>

          <div className="print-avoid-break">
            <table className="w-full table-fixed border-collapse text-left text-[11px] sm:text-xs">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/80 text-slate-500">
                  <th className="w-[26%] px-3 py-2.5 font-semibold sm:px-6 sm:py-3">
                    Kennzahl
                  </th>
                  {evaluatedSnapshots.map(({ snapshot }) => (
                    <th
                      key={snapshot.id}
                      className="px-2 py-2.5 text-right font-semibold text-slate-900 sm:px-4 sm:py-3"
                    >
                      <div className="flex flex-col items-end gap-1 sm:flex-row sm:items-center sm:justify-end sm:gap-1.5">
                        <span className="line-clamp-2 break-words leading-tight text-right">
                          {snapshot.name}
                        </span>
                        <div className="no-print flex shrink-0 items-center gap-0.5">
                          <Button
                            variant="iconCompact"
                            onClick={() => onLoadSnapshot(snapshot)}
                            title="In Editor laden"
                            aria-label={`${snapshot.name} in Editor laden`}
                          >
                            <ArrowDownToLine className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            variant="iconCompactDanger"
                            onClick={() => onDeleteSnapshot(snapshot.id)}
                            title="Entfernen"
                            aria-label={`${snapshot.name} entfernen`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 tabular-nums">
                <tr>
                  <td className="px-3 py-2.5 font-semibold text-slate-900 sm:px-6 sm:py-3">
                    Brutto
                  </td>
                  {evaluatedSnapshots.map(({ snapshot, result }) => (
                    <td
                      key={snapshot.id}
                      className="px-2 py-2.5 text-right text-xs font-bold text-slate-950 sm:px-4 sm:py-3 sm:text-sm"
                    >
                      {formatCurrency(result.costs.totalGross)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-3 py-2 text-slate-500 sm:px-6 sm:py-2.5">
                    Netto
                  </td>
                  {evaluatedSnapshots.map(({ snapshot, result }) => (
                    <td
                      key={snapshot.id}
                      className="px-2 py-2 text-right text-slate-700 sm:px-4 sm:py-2.5"
                    >
                      {formatCurrency(result.costs.totalNet)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-3 py-2 text-slate-500 sm:px-6 sm:py-2.5">
                    Differenz
                  </td>
                  {evaluatedSnapshots.map(({ snapshot, result }) => {
                    const currentVal =
                      displayMode === 'gross'
                        ? result.costs.totalGross
                        : result.costs.totalNet;
                    const diff = currentVal - minPrimaryCost;
                    return (
                      <td
                        key={snapshot.id}
                        className="px-2 py-2 text-right sm:px-4 sm:py-2.5"
                      >
                        {diff <= 0.01 ? (
                          <span className="font-semibold text-emerald-700">
                            Günstigste
                          </span>
                        ) : (
                          <span className="text-slate-600">
                            +{formatCurrency(diff)}
                          </span>
                        )}
                      </td>
                    );
                  })}
                </tr>
                <tr>
                  <td className="px-3 py-2 text-slate-500 sm:px-6 sm:py-2.5">
                    Neugeräte
                  </td>
                  {evaluatedSnapshots.map(({ snapshot, result }) => (
                    <td
                      key={snapshot.id}
                      className="px-2 py-2 text-right text-slate-800 sm:px-4 sm:py-2.5"
                    >
                      <span className="font-semibold">
                        {formatInteger(result.counts.totalNewDevices)}
                      </span>
                      <span className="text-slate-400"> Stk.</span>
                      {result.newDeviceLines.length > 0 && (
                        <div className="hidden text-[11px] text-slate-400 sm:block">
                          {result.newDeviceLines
                            .map(
                              (line) =>
                                `${formatInteger(line.count)}× ${line.modelName.replace('s.QUAD ', '')}`,
                            )
                            .join(', ')}
                        </div>
                      )}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-3 py-2 text-slate-500 sm:px-6 sm:py-2.5">
                    Lizenzen
                  </td>
                  {evaluatedSnapshots.map(({ snapshot, result }) => (
                    <td
                      key={snapshot.id}
                      className="px-2 py-2 text-right text-slate-800 sm:px-4 sm:py-2.5"
                    >
                      {formatInteger(result.counts.licensedCount)} Stk.
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-3 py-2 text-slate-500 sm:px-6 sm:py-2.5">
                    Flotte
                  </td>
                  {evaluatedSnapshots.map(({ snapshot, result }) => (
                    <td
                      key={snapshot.id}
                      className="px-2 py-2 text-right text-slate-800 sm:px-4 sm:py-2.5"
                    >
                      {result.counts.targetMembers > 0 ? (
                        <>
                          {formatPercent(result.counts.coveragePercent)}
                          <span className="hidden text-slate-400 sm:inline">
                            {' '}
                            ({formatInteger(result.counts.activeFleetCount)}/
                            {formatInteger(result.counts.targetMembers)})
                          </span>
                        </>
                      ) : (
                        `${formatInteger(result.counts.activeFleetCount)} Stk.`
                      )}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </Card>
  );
}
