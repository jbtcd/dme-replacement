import { formatCurrency, formatInteger } from '@/lib/format';
import type { PrintSummaryHeaderProps } from './PrintSummaryHeader.types';

const ACTION_LABELS = {
  license: 'AES+ Lizenz nachrüsten',
  replace: 'Ersetzen',
  retire: 'Aussondern',
} as const;

export function PrintSummaryHeader({
  config,
  result,
}: PrintSummaryHeaderProps) {
  const formattedDate = new Intl.DateTimeFormat('de-DE', {
    dateStyle: 'long',
  }).format(new Date());

  return (
    <div className="print-only space-y-4">
      <div className="flex items-end justify-between border-b-2 border-red-700 pb-3">
        <div>
          <p className="text-xs font-semibold tracking-wider text-red-700 uppercase">
            Freiwillige Feuerwehr · Beschaffungs- &amp; Haushaltsplanung
          </p>
          <h1 className="mt-0.5 text-2xl font-bold text-slate-950">
            DME-Umstellung auf AES+ Verschlüsselung
          </h1>
        </div>
        <div className="text-right text-xs text-slate-600">
          <div>Stand: {formattedDate}</div>
          <div>
            Anzeige: {config.priceDisplayMode === 'gross' ? 'Brutto' : 'Netto'}{' '}
            (MwSt. {config.vatRate} %)
          </div>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs tabular-nums">
        <div>
          <div className="text-[10px] font-semibold text-slate-500 uppercase">
            Bedarfsmodus
          </div>
          <div className="font-semibold text-slate-900">
            {config.demandMode === 'target'
              ? `Ziel-Ausstattung (${formatInteger(config.targetMembers)})`
              : 'Bestandserhalt'}
          </div>
        </div>
        <div>
          <div className="text-[10px] font-semibold text-slate-500 uppercase">
            Bestand / Bereits AES+
          </div>
          <div className="font-semibold text-slate-900">
            {formatInteger(result.counts.inventoryTotal)} Stk. ·{' '}
            {formatInteger(result.counts.alreadyAesPlusCount)} AES+
          </div>
        </div>
        <div>
          <div className="text-[10px] font-semibold text-slate-500 uppercase">
            Rabatt / Lizenzpreis
          </div>
          <div className="font-semibold text-slate-900">
            {config.discountPercent} % · {formatCurrency(config.licenseNetPrice)}{' '}
            netto
          </div>
        </div>
        <div>
          <div className="text-[10px] font-semibold text-slate-500 uppercase">
            Reserve / High-RIC
          </div>
          <div className="font-semibold text-slate-900">
            +{formatInteger(result.counts.reserveCount)} Res. ·{' '}
            {formatInteger(config.highRicDemandCount)} High-RIC
          </div>
        </div>
      </div>

      <div className="print-avoid-break rounded-lg border border-slate-200">
        <div className="border-b border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 uppercase">
          Bestandsübersicht &amp; Maßnahmen je Meldertyp
        </div>
        <table className="w-full border-collapse text-left text-xs tabular-nums">
          <thead>
            <tr className="border-b border-slate-200 text-slate-500">
              <th className="px-3 py-1.5 font-semibold">Meldertyp</th>
              <th className="px-3 py-1.5 font-semibold">Anzahl</th>
              <th className="px-3 py-1.5 font-semibold">Bereits AES+</th>
              <th className="px-3 py-1.5 font-semibold">AES+-fähig</th>
              <th className="px-3 py-1.5 font-semibold">Maßnahme</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {result.inventoryEvaluations.map((entry) => (
              <tr key={entry.item.id}>
                <td className="px-3 py-1.5 font-semibold text-slate-900">
                  {entry.item.name}
                </td>
                <td className="px-3 py-1.5">{formatInteger(entry.count)}</td>
                <td className="px-3 py-1.5">
                  {entry.item.aesLicenseCapable
                    ? formatInteger(entry.alreadyAesPlusCount)
                    : '—'}
                </td>
                <td className="px-3 py-1.5">
                  {entry.item.aesLicenseCapable ? 'Ja' : 'Nein'}
                </td>
                <td className="px-3 py-1.5">
                  {ACTION_LABELS[entry.effectiveAction]}
                  {entry.replacementModelName
                    ? ` → ${entry.replacementModelName}`
                    : ''}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
