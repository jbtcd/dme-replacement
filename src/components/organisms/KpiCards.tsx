import { ProgressBar } from '@/components/atoms/ProgressBar';
import { KpiCard } from '@/components/molecules/KpiCard';
import {
  formatCurrency,
  formatInteger,
  formatPercent,
  pickPrimarySecondaryAmount,
} from '@/lib/format';
import type { KpiCardsProps } from './KpiCards.types';

export function KpiCards({ result, displayMode }: KpiCardsProps) {
  const { costs, counts, newDeviceLines } = result;
  const total = pickPrimarySecondaryAmount(
    costs.totalNet,
    costs.totalGross,
    displayMode,
  );
  const clampedCoverage = Math.min(100, Math.max(0, counts.coveragePercent));

  const modelSummary = newDeviceLines
    .map((line) => `${formatInteger(line.count)}× ${line.modelName}`)
    .join(' · ');

  const licenseFooter =
    counts.alreadyAesPlusCount > 0 ? (
      <>
        +{formatInteger(counts.alreadyAesPlusCount)} bereits AES+ ·{' '}
        {formatCurrency(
          displayMode === 'gross' ? costs.licensesGross : costs.licensesNet,
        )}
      </>
    ) : displayMode === 'gross' ? (
      `${formatCurrency(costs.licensesGross)} Brutto`
    ) : (
      `${formatCurrency(costs.licensesNet)} Netto`
    );

  return (
    <section
      aria-label="Kennzahlen"
      className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
    >
      <KpiCard
        variant="dark"
        label={`Gesamtkosten (${total.primaryLabel})`}
        value={formatCurrency(total.primary)}
        footer={`${total.secondaryLabel}: ${formatCurrency(total.secondary)} · MwSt. ${costs.vatRate} %`}
      />

      <KpiCard
        label="Neugeräte"
        value={formatInteger(counts.totalNewDevices)}
        unit="Stk."
        footer={modelSummary || 'Keine Neubeschaffung'}
        footerTitle={modelSummary || 'Keine Neubeschaffung'}
        truncateFooter
      />

      <KpiCard
        label="AES+ Lizenzen"
        value={formatInteger(counts.licensedCount)}
        unit="Nachrüstungen"
        footer={licenseFooter}
      />

      <KpiCard
        label="Abdeckungsgrad"
        headerMeta={`${formatInteger(counts.activeFleetCount)} / ${formatInteger(counts.targetMembers)}`}
        value={formatPercent(counts.coveragePercent)}
        progressBar={
          <ProgressBar
            animated
            segments={[
              {
                id: 'coverage',
                percent: clampedCoverage,
                colorClassName:
                  counts.coveragePercent >= 100
                    ? 'bg-emerald-500'
                    : 'bg-slate-900',
              },
            ]}
          />
        }
      />
    </section>
  );
}
