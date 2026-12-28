import { calculateDmePlan } from '@/lib/calculator';
import {
  formatCurrency,
  formatInteger,
  formatPercent,
  pickPrimarySecondaryAmount,
} from '@/lib/format';
import { AesLegalNotice } from './AesLegalNotice';
import type { PrintReportProps } from './PrintReport.types';
import { PrintSummaryHeader } from './PrintSummaryHeader';

const ACTION_LABELS = {
  license: 'AES+ Lizenz nachrüsten',
  replace: 'Ersetzen',
  retire: 'Aussondern',
} as const;

export function PrintReport({
  config,
  result,
  snapshots,
  showComparison,
  showLegalNotice,
}: PrintReportProps) {
  const { costs, counts, newDeviceLines, licenseLines, additionalCostLines } =
    result;
  const isGross = config.priceDisplayMode === 'gross';
  const vatMultiplier = 1 + costs.vatRate / 100;
  const total = pickPrimarySecondaryAmount(
    costs.totalNet,
    costs.totalGross,
    config.priceDisplayMode,
  );
  const hasTarget = counts.targetMembers > 0;

  const modelSummary = newDeviceLines
    .map((line) => `${formatInteger(line.count)}× ${line.modelName}`)
    .join(', ');

  const evaluatedSnapshots = showComparison
    ? snapshots.slice(0, 3).map((snapshot) => ({
        snapshot,
        result: calculateDmePlan(snapshot.config),
      }))
    : [];

  const minSnapshotPrimaryCost =
    evaluatedSnapshots.length > 0
      ? Math.min(
          ...evaluatedSnapshots.map((entry) =>
            isGross
              ? entry.result.costs.totalGross
              : entry.result.costs.totalNet,
          ),
        )
      : 0;

  const comparisonSectionNumber = showLegalNotice ? 4 : 3;

  return (
    <article className="space-y-5 text-slate-900">
      <PrintSummaryHeader config={config} result={result} />

      {/* 4-Column Executive KPI Strip */}
      <section
        aria-label="Kennzahlen"
        className="print-avoid-break grid grid-cols-4 gap-2.5 tabular-nums"
      >
        <div className="rounded-md border border-slate-300 border-l-[3px] border-l-red-700 bg-slate-50 px-3 py-2.5">
          <div className="text-[9.5px] font-semibold tracking-wide text-slate-500 uppercase">
            Gesamtkosten ({total.primaryLabel})
          </div>
          <div className="mt-1 text-base font-bold text-slate-950">
            {formatCurrency(total.primary)}
          </div>
          <div className="mt-0.5 text-[10px] text-slate-600">
            {total.secondaryLabel}: {formatCurrency(total.secondary)}
          </div>
        </div>

        <div className="rounded-md border border-slate-200 bg-white px-3 py-2.5">
          <div className="text-[9.5px] font-semibold tracking-wide text-slate-500 uppercase">
            Neugeräte
          </div>
          <div className="mt-1 text-base font-bold text-slate-950">
            {formatInteger(counts.totalNewDevices)}{' '}
            <span className="text-xs font-normal text-slate-500">Stk.</span>
          </div>
          <div className="mt-0.5 text-[10px] leading-snug text-slate-600">
            {modelSummary || 'Keine Neubeschaffung'}
          </div>
        </div>

        <div className="rounded-md border border-slate-200 bg-white px-3 py-2.5">
          <div className="text-[9.5px] font-semibold tracking-wide text-slate-500 uppercase">
            AES+ Lizenzen
          </div>
          <div className="mt-1 text-base font-bold text-slate-950">
            {formatInteger(counts.licensedCount)}{' '}
            <span className="text-xs font-normal text-slate-500">Stk.</span>
          </div>
          <div className="mt-0.5 text-[10px] leading-snug text-slate-600">
            {formatCurrency(isGross ? costs.licensesGross : costs.licensesNet)}{' '}
            {isGross ? 'Brutto' : 'Netto'}
            {counts.alreadyAesPlusCount > 0
              ? ` · +${formatInteger(counts.alreadyAesPlusCount)} vorh.`
              : ''}
          </div>
        </div>

        <div className="rounded-md border border-slate-200 bg-white px-3 py-2.5">
          <div className="text-[9.5px] font-semibold tracking-wide text-slate-500 uppercase">
            {hasTarget ? 'Flotte & Abdeckung' : 'Flotte gesamt'}
          </div>
          <div className="mt-1 text-base font-bold text-slate-950">
            {hasTarget ? (
              formatPercent(counts.coveragePercent)
            ) : (
              <>
                {formatInteger(counts.activeFleetCount)}{' '}
                <span className="text-xs font-normal text-slate-500">Stk.</span>
              </>
            )}
          </div>
          <div className="mt-0.5 text-[10px] leading-snug text-slate-600">
            {hasTarget
              ? `${formatInteger(counts.activeFleetCount)} / ${formatInteger(counts.targetMembers)} aktiv`
              : '100 % AES+-fähig'}
            {counts.reserveCount > 0
              ? ` (+${formatInteger(counts.reserveCount)} Res.)`
              : ''}
          </div>
        </div>
      </section>

      {/* Section 1: Bestandsübersicht */}
      <section className="print-avoid-break space-y-2">
        <div className="flex items-baseline justify-between border-b border-slate-300 pb-1">
          <h2 className="text-xs font-bold tracking-wide text-slate-900 uppercase">
            1. Bestandsübersicht &amp; Maßnahmen je Meldertyp
          </h2>
          <span className="text-[10.5px] text-slate-500 tabular-nums">
            Altbestand gesamt: {formatInteger(counts.inventoryTotal)} Stk.
          </span>
        </div>

        <table className="w-full border-collapse text-left text-xs tabular-nums">
          <thead>
            <tr className="border-b border-slate-200 text-[10px] font-semibold tracking-wide text-slate-500 uppercase">
              <th className="py-1.5 pr-3">Meldertyp</th>
              <th className="px-3 py-1.5 text-right">Anzahl</th>
              <th className="px-3 py-1.5 text-right">Bereits AES+</th>
              <th className="px-3 py-1.5">AES+-fähig</th>
              <th className="py-1.5 pl-3">Geplante Maßnahme</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {result.inventoryEvaluations.map((entry) => (
              <tr key={entry.item.id}>
                <td className="py-1.5 pr-3 font-semibold text-slate-900">
                  {entry.item.name}
                </td>
                <td className="px-3 py-1.5 text-right">
                  {formatInteger(entry.count)}
                </td>
                <td className="px-3 py-1.5 text-right text-slate-600">
                  {entry.item.aesLicenseCapable
                    ? formatInteger(entry.alreadyAesPlusCount)
                    : '—'}
                </td>
                <td className="px-3 py-1.5 text-slate-600">
                  {entry.item.aesLicenseCapable ? 'Ja' : 'Nein'}
                </td>
                <td className="py-1.5 pl-3 text-slate-800">
                  {ACTION_LABELS[entry.effectiveAction]}
                  {entry.replacementModelName
                    ? ` → ${entry.replacementModelName}`
                    : ''}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* Section 2: Stückliste & Kostenaufschlüsselung */}
      <section className="print-avoid-break space-y-2">
        <div className="flex items-baseline justify-between border-b border-slate-300 pb-1">
          <h2 className="text-xs font-bold tracking-wide text-slate-900 uppercase">
            2. Stückliste &amp; Kostenaufschlüsselung
          </h2>
          <span className="text-[10.5px] text-slate-500 tabular-nums">
            Flotte nach Umstellung: {formatInteger(counts.totalFleetCount)} AES+
            Geräte
            {counts.reserveCount > 0
              ? ` (inkl. ${formatInteger(counts.reserveCount)} Reserve)`
              : ''}
          </span>
        </div>

        <table className="w-full border-collapse text-left text-xs tabular-nums">
          <thead>
            <tr className="border-b border-slate-200 text-[10px] font-semibold tracking-wide text-slate-500 uppercase">
              <th className="py-1.5 pr-3">Position</th>
              <th className="px-3 py-1.5 text-right">Menge</th>
              <th className="px-3 py-1.5 text-right">Einzel (Netto)</th>
              <th className="py-1.5 pl-3 text-right">
                Gesamt ({isGross ? 'Brutto' : 'Netto'})
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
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
                  <td className="py-2 pr-3">
                    <div className="font-semibold text-slate-900">
                      {line.modelName}
                    </div>
                    {details && (
                      <div className="text-[10.5px] text-slate-500">
                        {details}
                      </div>
                    )}
                  </td>
                  <td className="px-3 py-2 text-right font-medium text-slate-800">
                    {formatInteger(line.count)}
                  </td>
                  <td className="px-3 py-2 text-right text-slate-600">
                    {formatCurrency(line.unitNetPrice)}
                  </td>
                  <td className="py-2 pl-3 text-right font-semibold text-slate-900">
                    {formatCurrency(isGross ? listGross : line.listNetTotal)}
                  </td>
                </tr>
              );
            })}

            {costs.newDevicesDiscountNet > 0 && (
              <tr>
                <td
                  className="py-2 pr-3 font-medium text-emerald-800"
                  colSpan={3}
                >
                  Rabatt auf Neugeräte ({costs.discountPercent} %)
                </td>
                <td className="py-2 pl-3 text-right font-semibold text-emerald-800">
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
                <td className="py-2 pr-3">
                  <div className="font-semibold text-slate-900">
                    AES+ Lizenz · {line.modelName}
                  </div>
                  <div className="text-[10.5px] text-slate-500">
                    {line.alreadyAesPlusCount > 0
                      ? `Nachrüstung (${formatInteger(line.alreadyAesPlusCount)} bereits mit AES+)`
                      : 'Bestandsgerät nachrüsten'}
                  </div>
                </td>
                <td className="px-3 py-2 text-right font-medium text-slate-800">
                  {formatInteger(line.count)}
                </td>
                <td className="px-3 py-2 text-right text-slate-600">
                  {formatCurrency(line.unitNetPrice)}
                </td>
                <td className="py-2 pl-3 text-right font-semibold text-slate-900">
                  {formatCurrency(isGross ? line.grossTotal : line.netTotal)}
                </td>
              </tr>
            ))}

            {additionalCostLines.map((line) => (
              <tr key={line.id}>
                <td className="py-2 pr-3">
                  <div className="font-semibold text-slate-900">
                    {line.name}
                  </div>
                  <div className="text-[10.5px] text-slate-500">
                    {line.note || 'Einmalige Nebenkosten'}
                  </div>
                </td>
                <td className="px-3 py-2 text-right font-medium text-slate-800">
                  {formatInteger(line.quantity)}
                </td>
                <td className="px-3 py-2 text-right text-slate-600">
                  {formatCurrency(line.unitNetPrice)}
                </td>
                <td className="py-2 pl-3 text-right font-semibold text-slate-900">
                  {formatCurrency(isGross ? line.grossTotal : line.netTotal)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="flex justify-end border-t border-slate-300 pt-2.5 tabular-nums">
          <div className="w-72 space-y-1 text-xs">
            <div className="flex justify-between text-slate-600">
              <span>Zwischensumme Netto</span>
              <span className="font-medium text-slate-800">
                {formatCurrency(costs.totalNet)}
              </span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>MwSt. ({costs.vatRate} %)</span>
              <span className="font-medium text-slate-800">
                {formatCurrency(costs.vatAmount)}
              </span>
            </div>
            <div className="flex items-baseline justify-between border-t border-slate-900 pt-1.5 text-sm">
              <span className="font-bold text-slate-950">
                Gesamtkosten ({total.primaryLabel})
              </span>
              <span className="text-base font-bold text-slate-950">
                {formatCurrency(total.primary)}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Optionaler rechtlicher Hinweis */}
      {showLegalNotice && <AesLegalNotice variant="print" headingPrefix="3." />}

      {/* Optionaler Szenarienvergleich (max. 3 Varianten) */}
      {evaluatedSnapshots.length > 0 && (
        <section className="print-page-break space-y-3">
          <div className="flex items-baseline justify-between border-b border-slate-300 pb-1">
            <h2 className="text-xs font-bold tracking-wide text-slate-900 uppercase">
              {comparisonSectionNumber}. Szenarienvergleich (
              {evaluatedSnapshots.length} Varianten)
            </h2>
            <span className="text-[10.5px] text-slate-500">
              Preisanzeige: {isGross ? 'Brutto' : 'Netto'}
            </span>
          </div>

          <table className="w-full table-fixed border-collapse text-left text-xs tabular-nums">
            <thead>
              <tr className="border-b border-slate-200 text-[10px] font-semibold tracking-wide text-slate-500 uppercase">
                <th className="w-[28%] py-1.5 pr-3">Kennzahl</th>
                {evaluatedSnapshots.map(({ snapshot }) => (
                  <th
                    key={snapshot.id}
                    className="px-2 py-1.5 text-right text-slate-900"
                  >
                    {snapshot.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr>
                <td className="py-2 pr-3 font-semibold text-slate-900">
                  Gesamt Brutto
                </td>
                {evaluatedSnapshots.map(({ snapshot, result: snapResult }) => (
                  <td
                    key={snapshot.id}
                    className="px-2 py-2 text-right font-bold text-slate-950"
                  >
                    {formatCurrency(snapResult.costs.totalGross)}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-1.5 pr-3 text-slate-600">Gesamt Netto</td>
                {evaluatedSnapshots.map(({ snapshot, result: snapResult }) => (
                  <td
                    key={snapshot.id}
                    className="px-2 py-1.5 text-right text-slate-700"
                  >
                    {formatCurrency(snapResult.costs.totalNet)}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-1.5 pr-3 text-slate-600">
                  Differenz ({isGross ? 'Brutto' : 'Netto'})
                </td>
                {evaluatedSnapshots.map(({ snapshot, result: snapResult }) => {
                  const val = isGross
                    ? snapResult.costs.totalGross
                    : snapResult.costs.totalNet;
                  const diff = val - minSnapshotPrimaryCost;
                  return (
                    <td key={snapshot.id} className="px-2 py-1.5 text-right">
                      {diff <= 0.01 ? (
                        <span className="font-semibold text-emerald-800">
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
                <td className="py-1.5 pr-3 text-slate-600">Neugeräte</td>
                {evaluatedSnapshots.map(({ snapshot, result: snapResult }) => (
                  <td
                    key={snapshot.id}
                    className="px-2 py-1.5 text-right text-slate-800"
                  >
                    {formatInteger(snapResult.counts.totalNewDevices)} Stk.
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-1.5 pr-3 text-slate-600">AES+ Lizenzen</td>
                {evaluatedSnapshots.map(({ snapshot, result: snapResult }) => (
                  <td
                    key={snapshot.id}
                    className="px-2 py-1.5 text-right text-slate-800"
                  >
                    {formatInteger(snapResult.counts.licensedCount)} Stk.
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-1.5 pr-3 text-slate-600">Flotte</td>
                {evaluatedSnapshots.map(({ snapshot, result: snapResult }) => (
                  <td
                    key={snapshot.id}
                    className="px-2 py-1.5 text-right text-slate-800"
                  >
                    {snapResult.counts.targetMembers > 0
                      ? `${formatPercent(snapResult.counts.coveragePercent)} (${formatInteger(snapResult.counts.activeFleetCount)}/${formatInteger(snapResult.counts.targetMembers)})`
                      : `${formatInteger(snapResult.counts.activeFleetCount)} Stk.`}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </section>
      )}

      {/* Subtle Document Footer */}
      <footer className="border-t border-slate-200 pt-2 text-[9.5px] text-slate-400">
        Unverbindliche Kalkulationsgrundlage für die kommunale Haushalts- und
        Beschaffungsplanung · Erstellt mit dem DME AES+ Planer
      </footer>
    </article>
  );
}
