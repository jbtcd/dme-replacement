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

const MAX_SNAPSHOTS = 4;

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
  const evaluatedSnapshots = snapshots.map((snapshot) => ({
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
        count={snapshots.length}
        maxCount={MAX_SNAPSHOTS}
        onSave={onSaveSnapshot}
        onPopulatePresets={onPopulateStandardPresets}
      />

      {evaluatedSnapshots.length === 0 ? (
        <EmptyState
          title="Noch keine Szenarien gespeichert"
          description="Speichere deine aktuelle Planung oben als Snapshot oder lade mit einem Klick alle 4 Standard-Presets zum direkten Vergleich."
        />
      ) : (
        <div className="divide-y divide-slate-100">
          <div className="grid grid-cols-1 gap-8 p-6 md:grid-cols-2">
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

          <div className="print-avoid-break overflow-x-auto">
            <table className="w-full min-w-[600px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-slate-500">
                  <th className="px-6 py-3 font-semibold">Kennzahl</th>
                  {evaluatedSnapshots.map(({ snapshot }) => (
                    <th
                      key={snapshot.id}
                      className="px-4 py-3 font-semibold text-slate-900"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate">{snapshot.name}</span>
                        <div className="no-print flex shrink-0 items-center gap-0.5">
                          <Button
                            variant="iconCompact"
                            onClick={() => onLoadSnapshot(snapshot)}
                            title="In Editor laden"
                          >
                            <ArrowDownToLine className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            variant="iconCompactDanger"
                            onClick={() => onDeleteSnapshot(snapshot.id)}
                            title="Entfernen"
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
                  <td className="px-6 py-3 font-semibold text-slate-900">
                    Gesamt Brutto
                  </td>
                  {evaluatedSnapshots.map(({ snapshot, result }) => (
                    <td
                      key={snapshot.id}
                      className="px-4 py-3 text-sm font-bold text-slate-950"
                    >
                      {formatCurrency(result.costs.totalGross)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-6 py-2.5 text-slate-500">Gesamt Netto</td>
                  {evaluatedSnapshots.map(({ snapshot, result }) => (
                    <td key={snapshot.id} className="px-4 py-2.5 text-slate-700">
                      {formatCurrency(result.costs.totalNet)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-6 py-2.5 text-slate-500">
                    Differenz ({displayMode === 'gross' ? 'Brutto' : 'Netto'})
                  </td>
                  {evaluatedSnapshots.map(({ snapshot, result }) => {
                    const currentVal =
                      displayMode === 'gross'
                        ? result.costs.totalGross
                        : result.costs.totalNet;
                    const diff = currentVal - minPrimaryCost;
                    return (
                      <td key={snapshot.id} className="px-4 py-2.5">
                        {diff <= 0.01 ? (
                          <span className="font-semibold text-emerald-700">
                            Günstigste Option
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
                  <td className="px-6 py-2.5 text-slate-500">Neugeräte</td>
                  {evaluatedSnapshots.map(({ snapshot, result }) => (
                    <td key={snapshot.id} className="px-4 py-2.5 text-slate-800">
                      <span className="font-semibold">
                        {formatInteger(result.counts.totalNewDevices)}
                      </span>
                      {result.newDeviceLines.length > 0 && (
                        <span className="ml-1.5 text-[11px] text-slate-400">
                          (
                          {result.newDeviceLines
                            .map(
                              (line) =>
                                `${formatInteger(line.count)}× ${line.modelName.replace('s.QUAD ', '')}`,
                            )
                            .join(', ')}
                          )
                        </span>
                      )}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-6 py-2.5 text-slate-500">AES+ Lizenzen</td>
                  {evaluatedSnapshots.map(({ snapshot, result }) => (
                    <td key={snapshot.id} className="px-4 py-2.5 text-slate-800">
                      {formatInteger(result.counts.licensedCount)} Stk.
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-6 py-2.5 text-slate-500">Abdeckung</td>
                  {evaluatedSnapshots.map(({ snapshot, result }) => (
                    <td key={snapshot.id} className="px-4 py-2.5 text-slate-800">
                      {formatPercent(result.counts.coveragePercent)}{' '}
                      <span className="text-slate-400">
                        ({formatInteger(result.counts.activeFleetCount)}/
                        {formatInteger(result.counts.targetMembers)})
                      </span>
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
