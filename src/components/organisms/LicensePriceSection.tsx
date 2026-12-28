'use client';

import { KeyRound } from 'lucide-react';
import { Card } from '@/components/atoms/Card';
import { NumberInput } from '@/components/atoms/NumberInput';
import { FormField } from '@/components/molecules/FormField';
import { SectionHeader } from '@/components/molecules/SectionHeader';
import { formatCurrency } from '@/lib/format';
import type { LicensePriceSectionProps } from './LicensePriceSection.types';

export function LicensePriceSection({
  config,
  onChange,
}: LicensePriceSectionProps) {
  const vatMultiplier = 1 + Math.max(0, config.vatRate) / 100;

  return (
    <Card radius="xl" variant="embedded" className="p-4 sm:p-5">
      <SectionHeader
        title="AES+ Upgrade- / Lizenzkosten je Altgerät"
        description="Gilt für alle Bestandsgeräte mit Aktion „Lizenz nachrüsten“"
        headingLevel="h3"
        icon={<KeyRound className="h-4 w-4" />}
        iconVariant="emerald"
        iconSize="md"
        bordered={false}
        className="gap-4"
        rightSlot={
          <div className="flex w-full flex-wrap items-end justify-between gap-3 sm:w-auto sm:justify-start">
            <FormField
              label="Netto (€)"
              htmlFor="modal-license-price"
              labelVariant="uppercase"
              className="w-36"
            >
              <NumberInput
                id="modal-license-price"
                min={0}
                step={1}
                focusTone="red"
                value={config.licenseNetPrice}
                onValueChange={(nextPrice) =>
                  onChange({ ...config, licenseNetPrice: nextPrice })
                }
              />
            </FormField>
            <div className="pb-2 text-xs text-slate-500 tabular-nums sm:pb-0 sm:pt-5">
              Brutto:{' '}
              <strong className="font-semibold text-slate-700">
                {formatCurrency(config.licenseNetPrice * vatMultiplier)}
              </strong>
            </div>
          </div>
        }
      />
    </Card>
  );
}
