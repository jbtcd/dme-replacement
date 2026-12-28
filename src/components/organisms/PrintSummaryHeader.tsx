import { formatCurrency, formatInteger } from '@/lib/format';
import type { PrintSummaryHeaderProps } from './PrintSummaryHeader.types';

export function PrintSummaryHeader({
  config,
  result,
}: PrintSummaryHeaderProps) {
  const formattedDate = new Intl.DateTimeFormat('de-DE', {
    dateStyle: 'long',
  }).format(new Date());

  return (
    <header className="space-y-3">
      <div className="flex items-end justify-between border-b-2 border-slate-900 pb-3">
        <div>
          <p className="text-[10px] font-bold tracking-widest text-red-700 uppercase">
            Freiwillige Feuerwehr · Beschaffungs- &amp; Haushaltsplanung
          </p>
          <h1 className="mt-0.5 text-xl font-bold tracking-tight text-slate-950">
            DME-Umstellung auf AES+ Verschlüsselung
          </h1>
        </div>
        <div className="text-right text-[11px] leading-snug text-slate-600">
          <div className="font-medium text-slate-800">Stand: {formattedDate}</div>
          <div>
            Anzeige: {config.priceDisplayMode === 'gross' ? 'Brutto' : 'Netto'}{' '}
            (MwSt. {config.vatRate} %)
          </div>
        </div>
      </div>

      <div className="grid grid-cols-4 divide-x divide-slate-200 rounded-md border border-slate-200 bg-slate-50/70 py-2 text-[11px] tabular-nums">
        <div className="px-3">
          <div className="text-[9.5px] font-semibold text-slate-500 uppercase">
            Bedarfsmodus
          </div>
          <div className="mt-0.5 font-semibold text-slate-900">
            {config.demandMode === 'target' && config.targetMembers > 0
              ? `Ziel-Ausstattung (${formatInteger(config.targetMembers)})`
              : 'Bestandserhalt'}
          </div>
        </div>
        <div className="px-3">
          <div className="text-[9.5px] font-semibold text-slate-500 uppercase">
            Bestand / Bereits AES+
          </div>
          <div className="mt-0.5 font-semibold text-slate-900">
            {formatInteger(result.counts.inventoryTotal)} Stk. ·{' '}
            {formatInteger(result.counts.alreadyAesPlusCount)} AES+
          </div>
        </div>
        <div className="px-3">
          <div className="text-[9.5px] font-semibold text-slate-500 uppercase">
            Rabatt / Lizenzpreis
          </div>
          <div className="mt-0.5 font-semibold text-slate-900">
            {config.discountPercent} % · {formatCurrency(config.licenseNetPrice)}{' '}
            netto
          </div>
        </div>
        <div className="px-3">
          <div className="text-[9.5px] font-semibold text-slate-500 uppercase">
            Reserve / High-RIC
          </div>
          <div className="mt-0.5 font-semibold text-slate-900">
            +{formatInteger(result.counts.reserveCount)} Res. ·{' '}
            {formatInteger(config.highRicDemandCount)} High-RIC
          </div>
        </div>
      </div>
    </header>
  );
}
