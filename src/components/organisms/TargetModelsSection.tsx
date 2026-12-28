'use client';

import { Package, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/atoms/Button';
import { Card } from '@/components/atoms/Card';
import { Input } from '@/components/atoms/Input';
import { NumberInput } from '@/components/atoms/NumberInput';
import { Select } from '@/components/atoms/Select';
import type { SelectOption } from '@/components/atoms/Select.types';
import { FormField } from '@/components/molecules/FormField';
import { SectionHeader } from '@/components/molecules/SectionHeader';
import { formatCurrency } from '@/lib/format';
import {
  findSwissphoneModelById,
  SWISSPHONE_AES_MODELS,
} from '@/lib/swissphone';
import type { TargetModel } from '@/lib/types';
import type { TargetModelsSectionProps } from './TargetModelsSection.types';

export function TargetModelsSection({
  config,
  onChange,
  embedded = false,
}: TargetModelsSectionProps) {
  const vatMultiplier = 1 + Math.max(0, config.vatRate) / 100;
  const usedTargetIds = new Set(config.targetModels.map((model) => model.id));
  const nextAvailableAesModel = SWISSPHONE_AES_MODELS.find(
    (spec) => !usedTargetIds.has(spec.id),
  );

  const updateModel = (
    id: string,
    updater: (model: TargetModel) => TargetModel,
  ): void => {
    onChange({
      ...config,
      targetModels: config.targetModels.map((model) =>
        model.id === id ? updater(model) : model,
      ),
    });
  };

  const handleModelSelectionChange = (
    oldId: string,
    nextModelId: string,
  ): void => {
    const spec = findSwissphoneModelById(nextModelId);
    if (!spec || !spec.aesCapable) {
      return;
    }

    onChange({
      ...config,
      targetModels: config.targetModels.map((model) =>
        model.id === oldId
          ? {
              id: spec.id,
              name: spec.name,
              netPrice: spec.defaultNetPrice ?? model.netPrice,
              description: spec.defaultDescription,
              aesCapable: true,
            }
          : model,
      ),
      expansionTargetModelId:
        config.expansionTargetModelId === oldId
          ? spec.id
          : config.expansionTargetModelId,
      highRicTargetModelId:
        config.highRicTargetModelId === oldId
          ? spec.id
          : config.highRicTargetModelId,
      reserveTargetModelId:
        config.reserveTargetModelId === oldId
          ? spec.id
          : config.reserveTargetModelId,
      inventory: config.inventory.map((item) =>
        item.replacementModelId === oldId
          ? { ...item, replacementModelId: spec.id }
          : item,
      ),
    });
  };

  const handleAddModel = (): void => {
    if (!nextAvailableAesModel) {
      return;
    }
    const newTarget: TargetModel = {
      id: nextAvailableAesModel.id,
      name: nextAvailableAesModel.name,
      netPrice: nextAvailableAesModel.defaultNetPrice ?? 450,
      description: nextAvailableAesModel.defaultDescription,
      aesCapable: true,
    };
    onChange({
      ...config,
      targetModels: [...config.targetModels, newTarget],
    });
  };

  const handleDeleteModel = (id: string): void => {
    if (config.targetModels.length <= 1) {
      return;
    }
    const remaining = config.targetModels.filter((model) => model.id !== id);
    const fallbackId = remaining[0]?.id ?? 'squad-x16v';

    onChange({
      ...config,
      targetModels: remaining,
      expansionTargetModelId:
        config.expansionTargetModelId === id
          ? fallbackId
          : config.expansionTargetModelId,
      highRicTargetModelId:
        config.highRicTargetModelId === id
          ? fallbackId
          : config.highRicTargetModelId,
      reserveTargetModelId:
        config.reserveTargetModelId === id
          ? fallbackId
          : config.reserveTargetModelId,
      inventory: config.inventory.map((item) =>
        item.replacementModelId === id
          ? { ...item, replacementModelId: fallbackId }
          : item,
      ),
    });
  };

  return (
    <Card
      radius="xl"
      variant={embedded ? 'embedded' : 'subtle'}
      noPrint={!embedded}
    >
      <SectionHeader
        title="Neue Ziel-Modelle (nur AES+-fähige Swissphone-Melder)"
        description="Netto-Stückpreise & Ausstattungen frei pflegbar"
        icon={<Package className="h-4 w-4" />}
      />

      <div className="divide-y divide-slate-100">
        {config.targetModels.map((model) => {
          const availableOptions: readonly SelectOption[] =
            SWISSPHONE_AES_MODELS.filter(
              (spec) => spec.id === model.id || !usedTargetIds.has(spec.id),
            ).map((spec) => ({ value: spec.id, label: spec.name }));

          return (
            <div key={model.id} className="space-y-1.5 px-4 py-3.5 sm:px-5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1.25fr)_7.5rem_minmax(0,1.55fr)_2.25rem] sm:items-end">
                <FormField label="AES+-Modell" labelVariant="uppercase">
                  <Select
                    value={model.id}
                    options={availableOptions}
                    className="font-medium"
                    onChange={(event) =>
                      handleModelSelectionChange(model.id, event.target.value)
                    }
                  />
                </FormField>

                <FormField label="Netto (€)" labelVariant="uppercase">
                  <NumberInput
                    min={0}
                    step={1}
                    value={model.netPrice}
                    onValueChange={(nextNetPrice) =>
                      updateModel(model.id, (prev) => ({
                        ...prev,
                        netPrice: nextNetPrice,
                      }))
                    }
                  />
                </FormField>

                <FormField label="Beschreibung" labelVariant="uppercase">
                  <Input
                    type="text"
                    value={model.description}
                    className="text-slate-700"
                    onChange={(event) =>
                      updateModel(model.id, (prev) => ({
                        ...prev,
                        description: event.target.value,
                      }))
                    }
                  />
                </FormField>

                <div className="flex justify-end">
                  <Button
                    variant="iconDangerBordered"
                    size="iconMd"
                    onClick={() => handleDeleteModel(model.id)}
                    disabled={config.targetModels.length <= 1}
                    aria-label={`${model.name} löschen`}
                    title={
                      config.targetModels.length <= 1
                        ? 'Mindestens ein Ziel-Modell erforderlich'
                        : 'Ziel-Modell löschen'
                    }
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div className="text-[11px] text-slate-400 tabular-nums">
                Brutto-Stückpreis (inkl. {config.vatRate} % MwSt.):{' '}
                <span className="font-medium text-slate-600">
                  {formatCurrency(model.netPrice * vatMultiplier)}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="border-t border-slate-100 bg-slate-50/60 px-5 py-3">
        <Button
          variant="secondarySoft"
          className="px-3 py-1.5"
          onClick={handleAddModel}
          disabled={!nextAvailableAesModel}
        >
          <Plus className="h-3.5 w-3.5" />
          <span>
            {nextAvailableAesModel
              ? 'AES+-Zielmodell hinzufügen'
              : 'Alle AES+-Modelle bereits im Katalog'}
          </span>
        </Button>
      </div>
    </Card>
  );
}
