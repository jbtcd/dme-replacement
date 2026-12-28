'use client';

import { Badge } from '@/components/atoms/Badge';
import { Card } from '@/components/atoms/Card';
import { Checkbox } from '@/components/atoms/Checkbox';
import { NumberInput } from '@/components/atoms/NumberInput';
import { Select } from '@/components/atoms/Select';
import type { SelectOption } from '@/components/atoms/Select.types';
import { ChoiceCard } from '@/components/molecules/ChoiceCard';
import { FormField } from '@/components/molecules/FormField';
import { FormRowSection } from '@/components/molecules/FormRowSection';
import { SegmentedControl } from '@/components/molecules/SegmentedControl';
import type { SegmentedControlOption } from '@/components/molecules/SegmentedControl.types';
import { formatInteger } from '@/lib/format';
import type { ReserveMode } from '@/lib/types';
import type { DemandSectionProps } from './DemandSection.types';

const RESERVE_MODE_OPTIONS: readonly SegmentedControlOption<ReserveMode>[] = [
  { value: 'percent', label: '%' },
  { value: 'absolute', label: 'Stk.' },
] as const;

export function DemandSection({
  config,
  result,
  onChange,
}: DemandSectionProps) {
  const { highRic, counts } = result;
  const aesTargetOptions: readonly SelectOption[] = config.targetModels
    .filter((model) => model.aesCapable)
    .map((model) => ({ value: model.id, label: model.name }));
  const allTargetOptions: readonly SelectOption[] = config.targetModels.map(
    (model) => ({ value: model.id, label: model.name }),
  );

  const isHighRicCoveredByRetained =
    highRic.demandCount > 0 &&
    highRic.upgradedFromStandard === 0 &&
    highRic.newlyAddedDevices === 0;

  return (
    <Card noPrint divided>
      <FormRowSection
        title="Ziel-Flotte"
        description="Soll nur der aktive Bestand erhalten bleiben oder auf die volle Mitgliederzahl aufgestockt werden?"
        contentClassName="space-y-4 md:col-span-7"
      >
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <ChoiceCard
            title="Bestandserhalt"
            description={`${formatInteger(counts.retainedCount + counts.replacedCount)} Geräte aus Bestand`}
            selected={config.demandMode === 'maintain'}
            onSelect={() => onChange({ ...config, demandMode: 'maintain' })}
          />
          <ChoiceCard
            title="Ziel-Ausstattung"
            description={
              config.targetMembers > 0
                ? `Auf ${formatInteger(config.targetMembers)} Geräte aufstocken`
                : 'Auf gewünschte Zielzahl aufstocken'
            }
            selected={config.demandMode === 'target'}
            onSelect={() => onChange({ ...config, demandMode: 'target' })}
          />
        </div>

        {config.demandMode === 'target' && (
          <div className="flex flex-wrap items-end gap-3">
            <FormField
              label="Mitglieder / Zielzahl"
              htmlFor="target-members"
              className="w-full sm:w-40"
            >
              <NumberInput
                id="target-members"
                min={0}
                step={1}
                integer
                emptyWhenZero
                placeholder="z. B. 100"
                value={config.targetMembers}
                onValueChange={(nextMembers) =>
                  onChange({ ...config, targetMembers: nextMembers })
                }
              />
            </FormField>

            <FormField
              label="Modell für Aufstockung"
              htmlFor="expansion-model"
              className="min-w-0 flex-1 basis-44"
            >
              <Select
                id="expansion-model"
                value={config.expansionTargetModelId}
                options={aesTargetOptions}
                className="px-3"
                onChange={(event) =>
                  onChange({
                    ...config,
                    expansionTargetModelId: event.target.value,
                  })
                }
              />
            </FormField>

            {counts.expansionCount > 0 && (
              <Badge variant="blue" size="md" tabularNums>
                +{formatInteger(counts.expansionCount)} neu
              </Badge>
            )}
          </div>
        )}
      </FormRowSection>

      <FormRowSection
        title="Führungskräfte (High-RIC)"
        description="Geräte mit vielen RICs für Zug- und Gruppenführer."
        contentClassName="space-y-3 md:col-span-7"
        statusBadge={
          highRic.demandCount > 0 ? (
            isHighRicCoveredByRetained ? (
              <Badge
                variant="emerald"
                shape="pill"
                tabularNums
                className="px-2.5 py-1"
              >
                Gedeckt durch {formatInteger(highRic.retainedHighRicAvailable)}{' '}
                behaltene Altgeräte
              </Badge>
            ) : (
              <Badge
                variant="blue"
                shape="pill"
                tabularNums
                className="px-2.5 py-1"
              >
                {formatInteger(highRic.totalNewHighRicDevices)}×{' '}
                {highRic.targetModelName} eingeplant
              </Badge>
            )
          ) : undefined
        }
      >
        <div className="flex flex-wrap items-end gap-3">
          <FormField
            label="Anzahl"
            htmlFor="high-ric-count"
            className="w-full sm:w-32"
          >
            <NumberInput
              id="high-ric-count"
              min={0}
              step={1}
              integer
              value={config.highRicDemandCount}
              onValueChange={(nextCount) =>
                onChange({ ...config, highRicDemandCount: nextCount })
              }
            />
          </FormField>

          <FormField
            label="High-RIC-Modell"
            htmlFor="high-ric-model"
            className="min-w-0 flex-1 basis-44"
          >
            <Select
              id="high-ric-model"
              value={config.highRicTargetModelId}
              options={allTargetOptions}
              className="px-3"
              onChange={(event) =>
                onChange({
                  ...config,
                  highRicTargetModelId: event.target.value,
                })
              }
            />
          </FormField>
        </div>

        {highRic.retainedHighRicAvailable > 0 && (
          <Checkbox
            checked={config.useRetainedHighRicForDemand}
            onChange={(event) =>
              onChange({
                ...config,
                useRetainedHighRicForDemand: event.target.checked,
              })
            }
            label={`Behaltene High-RIC-Geräte (${formatInteger(highRic.retainedHighRicAvailable)} Stk.) anrechnen`}
          />
        )}
      </FormRowSection>

      <FormRowSection
        title="Reserve / Puffer"
        description="Zusätzliche Ersatzgeräte für Defekte oder Neuaufnahmen."
        contentClassName="flex flex-wrap items-end gap-3 md:col-span-7"
      >
        <FormField
          label="Menge"
          htmlFor="reserve-value"
          className="min-w-24 flex-1 sm:w-28 sm:flex-none"
        >
          <NumberInput
            id="reserve-value"
            min={0}
            max={config.reserveMode === 'percent' ? 100 : 1000}
            step={1}
            value={config.reserveValue}
            onValueChange={(nextReserve) =>
              onChange({ ...config, reserveValue: nextReserve })
            }
          />
        </FormField>

        <SegmentedControl
          value={config.reserveMode}
          options={RESERVE_MODE_OPTIONS}
          variant="bordered"
          className="h-10 sm:h-9"
          ariaLabel="Reserve-Einheit"
          onChange={(nextMode) => onChange({ ...config, reserveMode: nextMode })}
        />

        {counts.reserveCount > 0 && (
          <>
            <FormField
              label="Reserve-Modell"
              htmlFor="reserve-model"
              className="min-w-0 flex-1 basis-40"
            >
              <Select
                id="reserve-model"
                value={config.reserveTargetModelId}
                options={allTargetOptions}
                className="px-3"
                onChange={(event) =>
                  onChange({
                    ...config,
                    reserveTargetModelId: event.target.value,
                  })
                }
              />
            </FormField>

            <Badge variant="amber" size="md" tabularNums>
              +{formatInteger(counts.reserveCount)} Stk.
            </Badge>
          </>
        )}
      </FormRowSection>
    </Card>
  );
}
