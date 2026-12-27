import type {
  AdditionalCostItem,
  CalculatorConfig,
  InventoryItem,
  PresetId,
  TargetModel,
} from './types';

export const DEFAULT_TARGET_MODELS: readonly TargetModel[] = [
  {
    id: 'squad-x16v',
    name: 's.QUAD X16 V',
    netPrice: 429,
    description: 'Standard-DME (Set ohne Tasche)',
    aesCapable: true,
  },
  {
    id: 'squad-x36v',
    name: 's.QUAD X36 V',
    netPrice: 488,
    description: 'High-RIC / Führungskräfte (Set ohne Tasche)',
    aesCapable: true,
  },
] as const;

export const DEFAULT_INVENTORY: readonly InventoryItem[] = [
  {
    id: 'boss-925',
    modelId: 'boss-925',
    name: 'BOSS 925',
    count: 143,
    alreadyAesPlusCount: 0,
    aesLicenseCapable: false,
    isHighRicCapable: false,
    action: 'replace',
    replacementModelId: 'squad-x16v',
  },
  {
    id: 'squad-x35',
    modelId: 'squad-x35',
    name: 's.QUAD X35',
    count: 111,
    alreadyAesPlusCount: 0,
    aesLicenseCapable: true,
    isHighRicCapable: true,
    action: 'license',
    replacementModelId: 'squad-x16v',
  },
  {
    id: 'boss-935',
    modelId: 'boss-935',
    name: 'BOSS 935',
    count: 36,
    alreadyAesPlusCount: 0,
    aesLicenseCapable: true,
    isHighRicCapable: false,
    action: 'license',
    replacementModelId: 'squad-x16v',
  },
  {
    id: 'boss-915',
    modelId: 'boss-915',
    name: 'BOSS 915',
    count: 8,
    alreadyAesPlusCount: 0,
    aesLicenseCapable: true,
    isHighRicCapable: false,
    action: 'license',
    replacementModelId: 'squad-x16v',
  },
] as const;

export const SUGGESTED_ADDITIONAL_COSTS: readonly Omit<
  AdditionalCostItem,
  'id'
>[] = [
  {
    name: 'Programmierstation / Ladegerät',
    quantity: 1,
    unitNetPrice: 280,
    note: 'Für AES+ Schlüsselverwaltung & Geräteprogrammierung',
  },
  {
    name: 's.ONE Lizenzpaket / Software-Update',
    quantity: 1,
    unitNetPrice: 450,
    note: 'Einmalige Software-/Verwaltungskosten',
  },
  {
    name: 'Schutztaschen / Holster-Set',
    quantity: 50,
    unitNetPrice: 18,
    note: 'Optionales Zubehör für Neugeräte',
  },
] as const;

export const DEFAULT_CONFIG: CalculatorConfig = {
  vatRate: 19,
  priceDisplayMode: 'gross',
  discountPercent: 0,
  licenseNetPrice: 25,
  reserveMode: 'percent',
  reserveValue: 0,
  reserveTargetModelId: 'squad-x16v',
  targetMembers: 420,
  demandMode: 'maintain',
  expansionTargetModelId: 'squad-x16v',
  highRicDemandCount: 25,
  highRicTargetModelId: 'squad-x36v',
  useRetainedHighRicForDemand: true,
  targetModels: DEFAULT_TARGET_MODELS,
  inventory: DEFAULT_INVENTORY,
  additionalCosts: [],
};

export interface PresetDefinition {
  readonly id: PresetId;
  readonly label: string;
  readonly shortLabel: string;
  readonly description: string;
}

export const PRESET_DEFINITIONS: readonly PresetDefinition[] = [
  {
    id: 'minimal',
    label: 'Minimal',
    shortLabel: 'Minimal (nur BOSS 925 neu)',
    description:
      'Nur nicht-AES+-fähige Geräte ersetzen, Rest per Lizenz umstellen',
  },
  {
    id: 'squad-only',
    label: 'Reine s.QUAD-Flotte',
    shortLabel: 'Reine s.QUAD-Flotte',
    description:
      'Alle BOSS-Modelle ersetzen, vorhandene s.QUAD-Geräte per Lizenz behalten',
  },
  {
    id: 'replace-inventory',
    label: 'Bestand komplett neu',
    shortLabel: 'Bestand neu (inkl. 25× X36)',
    description:
      'Gesamten Altbestand durch Neugeräte ersetzen inkl. 25× High-RIC (X36 V)',
  },
  {
    id: 'full-420',
    label: 'Vollausstattung 420 neu',
    shortLabel: 'Vollausstattung 420 (inkl. 25× X36)',
    description:
      'Kompletterneuerung auf Ziel-Ausstattung 420 Geräte inkl. 25× High-RIC (X36 V)',
  },
] as const;

const findPreferredStandardModelId = (
  models: readonly TargetModel[],
): string => {
  const x16 = models.find((model) => model.name.toLowerCase().includes('x16'));
  if (x16) {
    return x16.id;
  }
  const cheapest = [...models].sort((a, b) => a.netPrice - b.netPrice)[0];
  return cheapest?.id ?? 'squad-x16v';
};

const findPreferredHighRicModelId = (
  models: readonly TargetModel[],
): string => {
  const x36 = models.find((model) => model.name.toLowerCase().includes('x36'));
  if (x36) {
    return x36.id;
  }
  const mostExpensive = [...models].sort((a, b) => b.netPrice - a.netPrice)[0];
  return mostExpensive?.id ?? 'squad-x36v';
};

export const applyPresetToConfig = (
  current: CalculatorConfig,
  presetId: PresetId,
): CalculatorConfig => {
  const standardModelId = findPreferredStandardModelId(current.targetModels);
  const highRicModelId = findPreferredHighRicModelId(current.targetModels);

  switch (presetId) {
    case 'minimal':
      return {
        ...current,
        demandMode: 'maintain',
        expansionTargetModelId: standardModelId,
        highRicTargetModelId: highRicModelId,
        useRetainedHighRicForDemand: true,
        inventory: current.inventory.map((item) => ({
          ...item,
          action: item.aesLicenseCapable ? 'license' : 'replace',
          replacementModelId: standardModelId,
        })),
      };

    case 'squad-only':
      return {
        ...current,
        demandMode: 'maintain',
        expansionTargetModelId: standardModelId,
        highRicTargetModelId: highRicModelId,
        useRetainedHighRicForDemand: true,
        inventory: current.inventory.map((item) => {
          const isSquad = item.name.toLowerCase().includes('s.quad');
          return {
            ...item,
            action: isSquad && item.aesLicenseCapable ? 'license' : 'replace',
            replacementModelId: standardModelId,
          };
        }),
      };

    case 'replace-inventory':
      return {
        ...current,
        demandMode: 'maintain',
        expansionTargetModelId: standardModelId,
        highRicDemandCount: 25,
        highRicTargetModelId: highRicModelId,
        useRetainedHighRicForDemand: true,
        inventory: current.inventory.map((item) => ({
          ...item,
          action: 'replace',
          replacementModelId: standardModelId,
        })),
      };

    case 'full-420':
      return {
        ...current,
        demandMode: 'target',
        targetMembers: 420,
        expansionTargetModelId: standardModelId,
        highRicDemandCount: 25,
        highRicTargetModelId: highRicModelId,
        useRetainedHighRicForDemand: true,
        inventory: current.inventory.map((item) => ({
          ...item,
          action: 'replace',
          replacementModelId: standardModelId,
        })),
      };
  }
};
