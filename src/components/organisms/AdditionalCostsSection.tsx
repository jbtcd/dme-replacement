'use client';

import { Plus, Receipt, Trash2 } from 'lucide-react';
import { Button } from '@/components/atoms/Button';
import { Card } from '@/components/atoms/Card';
import { Input } from '@/components/atoms/Input';
import { NumberInput } from '@/components/atoms/NumberInput';
import { EmptyState } from '@/components/molecules/EmptyState';
import { FormField } from '@/components/molecules/FormField';
import { SectionHeader } from '@/components/molecules/SectionHeader';
import { SUGGESTED_ADDITIONAL_COSTS } from '@/lib/defaults';
import { formatCurrency } from '@/lib/format';
import type { AdditionalCostItem } from '@/lib/types';
import type { AdditionalCostsSectionProps } from './AdditionalCostsSection.types';

const createCostItem = (
  preset?: Omit<AdditionalCostItem, 'id'>,
): AdditionalCostItem => ({
  id: `cost-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
  name: preset?.name ?? 'Neue Nebenkostenposition',
  quantity: preset?.quantity ?? 1,
  unitNetPrice: preset?.unitNetPrice ?? 0,
  note: preset?.note ?? '',
});

export function AdditionalCostsSection({
  config,
  onChange,
  embedded = false,
}: AdditionalCostsSectionProps) {
  const vatMultiplier = 1 + Math.max(0, config.vatRate) / 100;

  const updateCost = (
    id: string,
    updater: (item: AdditionalCostItem) => AdditionalCostItem,
  ): void => {
    onChange({
      ...config,
      additionalCosts: config.additionalCosts.map((item) =>
        item.id === id ? updater(item) : item,
      ),
    });
  };

  const handleAddCost = (preset?: Omit<AdditionalCostItem, 'id'>): void => {
    onChange({
      ...config,
      additionalCosts: [...config.additionalCosts, createCostItem(preset)],
    });
  };

  const handleDeleteCost = (id: string): void => {
    onChange({
      ...config,
      additionalCosts: config.additionalCosts.filter((item) => item.id !== id),
    });
  };

  return (
    <Card
      radius={embedded ? 'xl' : '2xl'}
      variant={embedded ? 'embedded' : 'default'}
      overflowHidden
      noPrint={!embedded}
    >
      <SectionHeader
        title="Einmalige Nebenkosten"
        description="Programmierstationen, s.ONE-Lizenzen, Zubehör oder Dienstleistung"
        icon={<Receipt className="h-4 w-4" />}
      />

      {config.additionalCosts.length === 0 ? (
        <EmptyState
          compact
          title="Noch keine Nebenkosten hinterlegt. Füge eigene Posten hinzu oder nutze einen der Vorschläge unten."
        />
      ) : (
        <div className="divide-y divide-slate-100">
          {config.additionalCosts.map((item) => {
            const lineNet = item.quantity * item.unitNetPrice;
            const lineGross = lineNet * vatMultiplier;

            return (
              <div
                key={item.id}
                className="grid grid-cols-1 gap-3 px-5 py-3.5 sm:grid-cols-12 sm:items-end"
              >
                <FormField
                  label="Bezeichnung"
                  labelVariant="uppercase"
                  className="sm:col-span-4"
                >
                  <Input
                    type="text"
                    value={item.name}
                    focusTone="red"
                    density="compact"
                    className="font-medium"
                    onChange={(event) =>
                      updateCost(item.id, (prev) => ({
                        ...prev,
                        name: event.target.value,
                      }))
                    }
                  />
                </FormField>

                <div className="grid grid-cols-2 gap-2 sm:col-span-4">
                  <FormField label="Menge" labelVariant="uppercase">
                    <NumberInput
                      min={0}
                      step={1}
                      integer
                      value={item.quantity}
                      focusTone="red"
                      density="compact"
                      fontWeight="medium"
                      className="px-2.5"
                      onValueChange={(nextQuantity) =>
                        updateCost(item.id, (prev) => ({
                          ...prev,
                          quantity: nextQuantity,
                        }))
                      }
                    />
                  </FormField>

                  <FormField label="Einzel (€ netto)" labelVariant="uppercase">
                    <NumberInput
                      min={0}
                      step={1}
                      value={item.unitNetPrice}
                      focusTone="red"
                      density="compact"
                      fontWeight="semibold"
                      className="px-2.5"
                      onValueChange={(nextPrice) =>
                        updateCost(item.id, (prev) => ({
                          ...prev,
                          unitNetPrice: nextPrice,
                        }))
                      }
                    />
                  </FormField>
                </div>

                <FormField
                  label={`Summe (${config.priceDisplayMode === 'gross' ? 'Brutto' : 'Netto'})`}
                  labelVariant="uppercase"
                  className="sm:col-span-3"
                >
                  <div className="rounded-lg bg-slate-50 px-3 py-1.5 text-sm font-semibold text-slate-900 tabular-nums">
                    {formatCurrency(
                      config.priceDisplayMode === 'gross' ? lineGross : lineNet,
                    )}
                  </div>
                </FormField>

                <div className="flex justify-end sm:col-span-1">
                  <Button
                    variant="iconDangerBordered"
                    size="iconSm"
                    onClick={() => handleDeleteCost(item.id)}
                    aria-label={`${item.name} entfernen`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 bg-slate-50/60 px-4 py-3 sm:px-5">
        <Button
          variant="secondarySoft"
          className="px-3 py-1.5"
          onClick={() => handleAddCost()}
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Posten hinzufügen</span>
        </Button>

        <span className="mx-1 hidden text-slate-300 sm:inline">|</span>

        {SUGGESTED_ADDITIONAL_COSTS.map((suggestion) => (
          <Button
            key={suggestion.name}
            variant="chip"
            className="gap-1"
            onClick={() => handleAddCost(suggestion)}
          >
            <Plus className="h-3 w-3 text-slate-400" />
            <span>{suggestion.name}</span>
          </Button>
        ))}
      </div>
    </Card>
  );
}
