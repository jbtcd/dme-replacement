'use client';

import { Plus, Trash2 } from 'lucide-react';
import { Badge } from '@/components/atoms/Badge';
import { Button } from '@/components/atoms/Button';
import { Card } from '@/components/atoms/Card';
import { NumberInput } from '@/components/atoms/NumberInput';
import { Select } from '@/components/atoms/Select';
import type {
  SelectOption,
  SelectOptionGroup,
} from '@/components/atoms/Select.types';
import { FormField } from '@/components/molecules/FormField';
import { formatInteger } from '@/lib/format';
import {
  findSwissphoneModelById,
  SWISSPHONE_CATALOG,
  SWISSPHONE_SERIES_ORDER,
} from '@/lib/swissphone';
import type { InventoryAction, InventoryItem } from '@/lib/types';
import type { InventorySectionProps } from './InventorySection.types';

export function InventorySection({
  config,
  result,
  onChange,
}: InventorySectionProps) {
  const aesTargetModels = config.targetModels.filter(
    (model) => model.aesCapable,
  );
  const aesTargetOptions: readonly SelectOption[] = aesTargetModels.map(
    (model) => ({ value: model.id, label: model.name }),
  );
  const fallbackTargetModelId = aesTargetModels[0]?.id ?? 'squad-x16v';
  const usedModelIds = new Set(config.inventory.map((item) => item.modelId));
  const nextAvailableModel = SWISSPHONE_CATALOG.find(
    (spec) => !usedModelIds.has(spec.id),
  );

  const updateItem = (
    id: string,
    updater: (item: InventoryItem) => InventoryItem,
  ): void => {
    onChange({
      ...config,
      inventory: config.inventory.map((item) =>
        item.id === id ? updater(item) : item,
      ),
    });
  };

  const handleModelChange = (itemId: string, nextModelId: string): void => {
    const spec = findSwissphoneModelById(nextModelId);
    if (!spec) {
      return;
    }
    updateItem(itemId, (prev) => ({
      ...prev,
      id: spec.id,
      modelId: spec.id,
      name: spec.name,
      aesLicenseCapable: spec.aesCapable,
      isHighRicCapable: spec.isHighRic,
      alreadyAesPlusCount: spec.aesCapable
        ? Math.min(prev.count, prev.alreadyAesPlusCount)
        : 0,
      action:
        !spec.aesCapable && prev.action === 'license'
          ? 'replace'
          : prev.action,
    }));
  };

  const handleAddItem = (): void => {
    if (!nextAvailableModel) {
      return;
    }
    const newItem: InventoryItem = {
      id: nextAvailableModel.id,
      modelId: nextAvailableModel.id,
      name: nextAvailableModel.name,
      count: 0,
      alreadyAesPlusCount: 0,
      aesLicenseCapable: nextAvailableModel.aesCapable,
      isHighRicCapable: nextAvailableModel.isHighRic,
      action: nextAvailableModel.aesCapable ? 'license' : 'replace',
      replacementModelId: fallbackTargetModelId,
    };
    onChange({
      ...config,
      inventory: [...config.inventory, newItem],
    });
  };

  const handleDeleteItem = (id: string): void => {
    onChange({
      ...config,
      inventory: config.inventory.filter((item) => item.id !== id),
    });
  };

  return (
    <Card noPrint overflowHidden>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-4 py-3.5 sm:gap-3 sm:px-6 sm:py-4">
        <div className="text-sm text-slate-600 tabular-nums">
          <strong className="font-semibold text-slate-950">
            {formatInteger(result.counts.inventoryTotal)} Meldeempfänger
          </strong>{' '}
          im Bestand
          {result.counts.alreadyAesPlusCount > 0 && (
            <span className="ml-2 text-xs text-emerald-700">
              ({formatInteger(result.counts.alreadyAesPlusCount)} bereits mit
              AES+)
            </span>
          )}
        </div>
        <span className="text-xs text-slate-400">
          Swissphone Katalog · jeder Typ einmal wählbar
        </span>
      </div>

      <div className="hidden grid-cols-[minmax(0,1.55fr)_5.25rem_6.5rem_minmax(0,1.4fr)_minmax(0,1.2fr)_2.25rem] gap-3 border-b border-slate-100 bg-slate-50/70 px-6 py-2.5 text-[11px] font-semibold tracking-wide text-slate-400 uppercase md:grid">
        <span>Meldertyp</span>
        <span>Anzahl</span>
        <span>Bereits AES+</span>
        <span>Maßnahme</span>
        <span>Ziel-Modell</span>
        <span />
      </div>

      <div className="divide-y divide-slate-100">
        {config.inventory.length === 0 ? (
          <div className="px-4 py-10 text-center text-sm text-slate-400 sm:px-6">
            Noch kein Bestand eingetragen.
          </div>
        ) : (
          config.inventory.map((item) => {
            const evaluation = result.inventoryEvaluations.find(
              (entry) => entry.item.id === item.id,
            );
            const effectiveAction = evaluation?.effectiveAction ?? item.action;
            const availableForRow = SWISSPHONE_CATALOG.filter(
              (spec) => spec.id === item.modelId || !usedModelIds.has(spec.id),
            );
            const modelGroups: readonly SelectOptionGroup[] =
              SWISSPHONE_SERIES_ORDER.map((series) => ({
                label: `${series}-Serie`,
                options: availableForRow
                  .filter((spec) => spec.series === series)
                  .map((spec) => ({ value: spec.id, label: spec.name })),
              })).filter((group) => group.options.length > 0);

            const actionOptions: readonly SelectOption[] = [
              {
                value: 'license',
                label: 'Lizenz nachrüsten',
                disabled: !item.aesLicenseCapable,
              },
              { value: 'replace', label: 'Ersetzen' },
              { value: 'retire', label: 'Aussondern' },
            ];

            return (
              <div
                key={item.id}
                className="grid grid-cols-2 gap-3 px-4 py-4 transition-colors hover:bg-slate-50/50 sm:px-6 md:grid-cols-[minmax(0,1.55fr)_5.25rem_6.5rem_minmax(0,1.4fr)_minmax(0,1.2fr)_2.25rem] md:items-start"
              >
                <div className="col-span-2 md:col-span-1">
                  <div className="flex items-end gap-2 md:block">
                    <FormField
                      label="Meldertyp"
                      labelVariant="uppercaseMobile"
                      className="min-w-0 flex-1"
                    >
                      <Select
                        value={item.modelId}
                        groups={modelGroups}
                        className="font-medium"
                        onChange={(event) =>
                          handleModelChange(item.id, event.target.value)
                        }
                      />
                    </FormField>

                    <div className="shrink-0 md:hidden">
                      <Button
                        variant="iconDangerBordered"
                        size="iconMd"
                        className="h-10 w-10 border-slate-200 text-slate-400"
                        onClick={() => handleDeleteItem(item.id)}
                        aria-label={`${item.name} entfernen`}
                        title="Modell entfernen"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    <Badge
                      variant={item.aesLicenseCapable ? 'emerald' : 'slate'}
                    >
                      {item.aesLicenseCapable
                        ? 'AES+-fähig'
                        : 'Kein AES+ möglich'}
                    </Badge>
                    {item.isHighRicCapable && (
                      <Badge variant="blue">High-RIC</Badge>
                    )}
                  </div>
                </div>

                <FormField label="Anzahl" labelVariant="uppercaseMobile">
                  <NumberInput
                    min={0}
                    step={1}
                    integer
                    value={item.count}
                    fontWeight="medium"
                    className="px-2.5"
                    onValueChange={(nextCount) =>
                      updateItem(item.id, (prev) => ({
                        ...prev,
                        count: nextCount,
                        alreadyAesPlusCount: Math.min(
                          nextCount,
                          prev.alreadyAesPlusCount,
                        ),
                      }))
                    }
                  />
                </FormField>

                <FormField label="Bereits AES+" labelVariant="uppercaseMobile">
                  {item.aesLicenseCapable ? (
                    <NumberInput
                      min={0}
                      max={item.count}
                      step={1}
                      integer
                      value={item.alreadyAesPlusCount}
                      fontWeight="medium"
                      className="px-2.5"
                      title="Anzahl Geräte dieses Typs, die bereits über eine AES+-Lizenz verfügen"
                      onValueChange={(nextAlreadyCount) =>
                        updateItem(item.id, (prev) => ({
                          ...prev,
                          alreadyAesPlusCount: Math.min(
                            prev.count,
                            nextAlreadyCount,
                          ),
                        }))
                      }
                    />
                  ) : (
                    <div className="flex h-10 items-center px-1 text-xs text-slate-300 sm:h-9">
                      —
                    </div>
                  )}
                </FormField>

                <FormField
                  label="Maßnahme"
                  labelVariant="uppercaseMobile"
                  className={
                    effectiveAction === 'replace'
                      ? 'col-span-1'
                      : 'col-span-2 md:col-span-1'
                  }
                >
                  <Select
                    value={effectiveAction}
                    options={actionOptions}
                    onChange={(event) => {
                      const nextAction = event.target.value as InventoryAction;
                      updateItem(item.id, (prev) => ({
                        ...prev,
                        action:
                          !prev.aesLicenseCapable && nextAction === 'license'
                            ? 'replace'
                            : nextAction,
                      }));
                    }}
                  />
                </FormField>

                <FormField
                  label="Ziel-Modell"
                  labelVariant="uppercaseMobile"
                  className={
                    effectiveAction === 'replace'
                      ? 'col-span-1'
                      : 'hidden md:block'
                  }
                >
                  {effectiveAction === 'replace' ? (
                    <Select
                      value={item.replacementModelId}
                      options={aesTargetOptions}
                      onChange={(event) =>
                        updateItem(item.id, (prev) => ({
                          ...prev,
                          replacementModelId: event.target.value,
                        }))
                      }
                    />
                  ) : (
                    <div className="flex h-9 items-center px-1 text-xs text-slate-300">
                      —
                    </div>
                  )}
                </FormField>

                <div className="hidden justify-end md:flex">
                  <Button
                    variant="iconDanger"
                    size="iconMd"
                    onClick={() => handleDeleteItem(item.id)}
                    aria-label={`${item.name} entfernen`}
                    title="Modell entfernen"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className="border-t border-slate-100 px-4 py-3 sm:px-6">
        <Button
          variant="textSubtle"
          className="min-h-9 sm:min-h-0"
          onClick={handleAddItem}
          disabled={!nextAvailableModel}
        >
          <Plus className="h-3.5 w-3.5" />
          <span>
            {nextAvailableModel
              ? 'Meldertyp hinzufügen'
              : 'Alle Swissphone-Modelle bereits hinzugefügt'}
          </span>
        </Button>
      </div>
    </Card>
  );
}
