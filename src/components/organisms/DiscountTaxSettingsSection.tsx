'use client';

import { Card } from '@/components/atoms/Card';
import { NumberInput } from '@/components/atoms/NumberInput';
import { FormField } from '@/components/molecules/FormField';
import { SegmentedControl } from '@/components/molecules/SegmentedControl';
import type { SegmentedControlOption } from '@/components/molecules/SegmentedControl.types';
import { formatCurrency } from '@/lib/format';
import type { PriceDisplayMode } from '@/lib/types';
import type { DiscountTaxSettingsSectionProps } from './DiscountTaxSettingsSection.types';

const PRICE_DISPLAY_OPTIONS: readonly SegmentedControlOption<PriceDisplayMode>[] =
  [
    { value: 'gross', label: 'Brutto (Haushalt)' },
    { value: 'net', label: 'Netto' },
  ] as const;

export function DiscountTaxSettingsSection({
  config,
  result,
  onChange,
}: DiscountTaxSettingsSectionProps) {
  return (
    <div className="space-y-5">
      <Card radius="xl" variant="embedded" className="p-5">
        <h3 className="text-sm font-semibold text-slate-900">
          Steuersatz &amp; Preisanzeige
        </h3>
        <p className="mt-0.5 text-xs text-slate-500">
          Für kommunale Haushalte wird standardmäßig Brutto als Hauptwert
          angezeigt.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField
            label="MwSt.-Satz (%)"
            htmlFor="modal-vat-rate"
            labelClassName="text-slate-700"
          >
            <NumberInput
              id="modal-vat-rate"
              min={0}
              max={50}
              step={0.5}
              focusTone="red"
              value={config.vatRate}
              onValueChange={(nextVatRate) =>
                onChange({ ...config, vatRate: nextVatRate })
              }
            />
          </FormField>

          <div>
            <span className="mb-1 block text-xs font-medium text-slate-700">
              Primäre Preisanzeige
            </span>
            <SegmentedControl
              value={config.priceDisplayMode}
              options={PRICE_DISPLAY_OPTIONS}
              variant="fullWidth"
              ariaLabel="Primäre Preisanzeige"
              onChange={(nextMode) =>
                onChange({ ...config, priceDisplayMode: nextMode })
              }
            />
          </div>
        </div>
      </Card>

      <Card radius="xl" variant="embedded" className="p-5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Rabatt / Ausschreibungspuffer auf Neubeschaffungen
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Wird nur auf neue Meldeempfänger angewendet (nicht auf Lizenzen
              oder Nebenkosten).
            </p>
          </div>
          <span className="rounded-lg bg-emerald-100 px-2.5 py-1 text-sm font-bold text-emerald-900 tabular-nums">
            {config.discountPercent.toFixed(
              Number.isInteger(config.discountPercent) ? 0 : 1,
            )}{' '}
            %
          </span>
        </div>

        <input
          type="range"
          min={0}
          max={30}
          step={0.5}
          value={config.discountPercent}
          onChange={(event) =>
            onChange({
              ...config,
              discountPercent: Number(event.target.value),
            })
          }
          className="mt-4 h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-red-600"
        />
        <div className="mt-2 flex items-center justify-between text-xs text-slate-500 tabular-nums">
          <span>0 %</span>
          <span>
            Aktuelle Ersparnis:{' '}
            <strong className="font-semibold text-emerald-700">
              {formatCurrency(
                config.priceDisplayMode === 'gross'
                  ? result.costs.newDevicesDiscountGross
                  : result.costs.newDevicesDiscountNet,
              )}
            </strong>{' '}
            ({config.priceDisplayMode === 'gross' ? 'Brutto' : 'Netto'})
          </span>
          <span>30 %</span>
        </div>
      </Card>
    </div>
  );
}
