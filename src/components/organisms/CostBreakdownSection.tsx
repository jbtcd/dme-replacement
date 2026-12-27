import { Card } from '@/components/atoms/Card';
import {
  formatCurrency,
  formatInteger,
  pickPrimarySecondaryAmount,
} from '@/lib/format';
import type { CostBreakdownSectionProps } from './CostBreakdownSection.types';

export function CostBreakdownSection({
  result,
  displayMode,
}: CostBreakdownSectionProps) {
  const { newDeviceLines, licenseLines, additionalCostLines, costs, counts } =
    result;
  const isGross = displayMode === 'gross';
  const vatMultiplier = 1 + costs.vatRate / 100;
  const totalSummary = pickPrimarySecondaryAmount(
    costs.totalNet,
    costs.totalGross,
    displayMode,
  );

  return (
    <Card overflowHidden printAvoidBreak>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-6 py-4">
        <h3 className="text-sm font-semibold text-slate-950">
          Stückliste &amp; Kostenaufschlüsselung
        </h3>
        <span className="text-xs text-slate-400 tabular-nums">
          Flotte gesamt: {formatInteger(counts.totalFleetCount)} AES+ Geräte
          {counts.reserveCount > 0
            ? ` (inkl. ${formatInteger(counts.reserveCount)} Reserve)`
            : ''}
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[540px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold tracking-wide text-slate-400 uppercase">
              <th className="px-6 py-2.5">Position</th>
              <th className="px-4 py-2.5 text-right">Menge</th>
              <th className="px-4 py-2.5 text-right">Einzel (Netto)</th>
              <th className="px-6 py-2.5 text-right">
                Gesamt ({isGross ? 'Brutto' : 'Netto'})
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 tabular-nums">
            {newDeviceLines.map((line) => {
              const listGross = line.listNetTotal * vatMultiplier;
              const details = [
                line.breakdown.fromReplacement > 0
                  ? `${formatInteger(line.breakdown.fromReplacement)} Ersatz`
                  : null,
                line.breakdown.fromExpansion > 0
                  ? `${formatInteger(line.breakdown.fromExpansion)} Aufstockung`
                  : null,
                line.breakdown.fromHighRicUpgrade > 0
                  ? `${formatInteger(line.breakdown.fromHighRicUpgrade)} High-RIC`
                  : null,
                line.breakdown.fromHighRicAdditional > 0
                  ? `${formatInteger(line.breakdown.fromHighRicAdditional)} High-RIC Zusatz`
                  : null,
                line.breakdown.fromReserve > 0
                  ? `${formatInteger(line.breakdown.fromReserve)} Reserve`
                  : null,
              ]
                .filter((part): part is string => Boolean(part))
                .join(' · ');

              return (
                <tr key={line.modelId}>
                  <td className="px-6 py-3.5">
                    <div className="font-medium text-slate-900">
                      {line.modelName}
                    </div>
                    {details && (
                      <div className="mt-0.5 text-xs text-slate-400">
                        {details}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-right font-medium text-slate-700">
                    {formatInteger(line.count)}
                  </td>
                  <td className="px-4 py-3.5 text-right text-slate-500">
                    {formatCurrency(line.unitNetPrice)}
                  </td>
                  <td className="px-6 py-3.5 text-right font-semibold text-slate-900">
                    {formatCurrency(isGross ? listGross : line.listNetTotal)}
                  </td>
                </tr>
              );
            })}

            {costs.newDevicesDiscountNet > 0 && (
              <tr className="bg-emerald-50/40">
                <td
                  className="px-6 py-3 font-medium text-emerald-800"
                  colSpan={3}
                >
                  Rabatt auf Neugeräte ({costs.discountPercent} %)
                </td>
                <td className="px-6 py-3 text-right font-semibold text-emerald-700">
                  −
                  {formatCurrency(
                    isGross
                      ? costs.newDevicesDiscountGross
                      : costs.newDevicesDiscountNet,
                  )}
                </td>
              </tr>
            )}

            {licenseLines.map((line) => (
              <tr key={line.inventoryId}>
                <td className="px-6 py-3.5">
                  <div className="font-medium text-slate-900">
                    AES+ Lizenz · {line.modelName}
                  </div>
                  <div className="mt-0.5 text-xs text-slate-400">
                    {line.alreadyAesPlusCount > 0
                      ? `Nachrüstung (${formatInteger(line.alreadyAesPlusCount)} bereits mit AES+)`
                      : 'Bestandsgerät nachrüsten'}
                  </div>
                </td>
                <td className="px-4 py-3.5 text-right font-medium text-slate-700">
                  {formatInteger(line.count)}
                </td>
                <td className="px-4 py-3.5 text-right text-slate-500">
                  {formatCurrency(line.unitNetPrice)}
                </td>
                <td className="px-6 py-3.5 text-right font-semibold text-slate-900">
                  {formatCurrency(isGross ? line.grossTotal : line.netTotal)}
                </td>
              </tr>
            ))}

            {additionalCostLines.map((line) => (
              <tr key={line.id}>
                <td className="px-6 py-3.5">
                  <div className="font-medium text-slate-900">{line.name}</div>
                  <div className="mt-0.5 text-xs text-slate-400">
                    Einmalige Nebenkosten
                  </div>
                </td>
                <td className="px-4 py-3.5 text-right font-medium text-slate-700">
                  {formatInteger(line.quantity)}
                </td>
                <td className="px-4 py-3.5 text-right text-slate-500">
                  {formatCurrency(line.unitNetPrice)}
                </td>
                <td className="px-6 py-3.5 text-right font-semibold text-slate-900">
                  {formatCurrency(isGross ? line.grossTotal : line.netTotal)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="border-t border-slate-200 bg-slate-50/70 px-6 py-4 tabular-nums">
        <div className="ml-auto max-w-xs space-y-1.5 text-xs text-slate-500">
          <div className="flex justify-between">
            <span>Zwischensumme Netto</span>
            <span className="font-medium text-slate-700">
              {formatCurrency(costs.totalNet)}
            </span>
          </div>
          <div className="flex justify-between">
            <span>MwSt. ({costs.vatRate} %)</span>
            <span className="font-medium text-slate-700">
              {formatCurrency(costs.vatAmount)}
            </span>
          </div>
          <div className="flex items-baseline justify-between border-t border-slate-200 pt-2 text-sm">
            <span className="font-semibold text-slate-950">
              Gesamt ({totalSummary.primaryLabel})
            </span>
            <span className="text-lg font-bold text-slate-950">
              {formatCurrency(totalSummary.primary)}
            </span>
          </div>
        </div>
      </div>
    </Card>
  );
}
