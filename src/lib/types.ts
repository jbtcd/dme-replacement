export type PriceDisplayMode = 'gross' | 'net';

export type ReserveMode = 'percent' | 'absolute';

export type DemandMode = 'maintain' | 'target';

export type InventoryAction = 'license' | 'replace' | 'retire';

export type PresetId =
  | 'minimal'
  | 'squad-only'
  | 'replace-inventory'
  | 'full-target';

export interface TargetModel {
  readonly id: string;
  readonly name: string;
  readonly netPrice: number;
  readonly description: string;
  readonly aesCapable: true;
}

export interface InventoryItem {
  readonly id: string;
  readonly modelId: string;
  readonly name: string;
  readonly count: number;
  readonly alreadyAesPlusCount: number;
  readonly aesLicenseCapable: boolean;
  readonly isHighRicCapable: boolean;
  readonly action: InventoryAction;
  readonly replacementModelId: string;
}

export interface AdditionalCostItem {
  readonly id: string;
  readonly name: string;
  readonly quantity: number;
  readonly unitNetPrice: number;
  readonly note: string;
}

export interface CalculatorConfig {
  readonly vatRate: number;
  readonly priceDisplayMode: PriceDisplayMode;
  readonly discountPercent: number;
  readonly licenseNetPrice: number;
  readonly reserveMode: ReserveMode;
  readonly reserveValue: number;
  readonly reserveTargetModelId: string;
  readonly targetMembers: number;
  readonly demandMode: DemandMode;
  readonly expansionTargetModelId: string;
  readonly highRicDemandCount: number;
  readonly highRicTargetModelId: string;
  readonly useRetainedHighRicForDemand: boolean;
  readonly targetModels: readonly TargetModel[];
  readonly inventory: readonly InventoryItem[];
  readonly additionalCosts: readonly AdditionalCostItem[];
}

export interface ScenarioSnapshot {
  readonly id: string;
  readonly name: string;
  readonly createdAt: string;
  readonly config: CalculatorConfig;
}

export interface InventoryItemEvaluation {
  readonly item: InventoryItem;
  readonly effectiveAction: InventoryAction;
  readonly count: number;
  readonly alreadyAesPlusCount: number;
  readonly licensesNeededCount: number;
  readonly replacementModelName: string | null;
}

export interface NewDeviceLineItem {
  readonly modelId: string;
  readonly modelName: string;
  readonly description: string;
  readonly count: number;
  readonly unitNetPrice: number;
  readonly listNetTotal: number;
  readonly discountNetTotal: number;
  readonly netTotal: number;
  readonly grossTotal: number;
  readonly breakdown: {
    readonly fromReplacement: number;
    readonly fromExpansion: number;
    readonly fromHighRicUpgrade: number;
    readonly fromHighRicAdditional: number;
    readonly fromReserve: number;
  };
}

export interface LicenseLineItem {
  readonly inventoryId: string;
  readonly modelName: string;
  readonly count: number;
  readonly alreadyAesPlusCount: number;
  readonly unitNetPrice: number;
  readonly netTotal: number;
  readonly grossTotal: number;
}

export interface AdditionalCostLineItem {
  readonly id: string;
  readonly name: string;
  readonly note: string;
  readonly quantity: number;
  readonly unitNetPrice: number;
  readonly netTotal: number;
  readonly grossTotal: number;
}

export interface HighRicSummary {
  readonly demandCount: number;
  readonly targetModelId: string;
  readonly targetModelName: string;
  readonly retainedHighRicAvailable: number;
  readonly coveredByRetained: number;
  readonly alreadyTargetedByReplacements: number;
  readonly upgradedFromStandard: number;
  readonly newlyAddedDevices: number;
  readonly totalNewHighRicDevices: number;
  readonly totalFleetHighRicDevices: number;
}

export interface CalculationResult {
  readonly inventoryEvaluations: readonly InventoryItemEvaluation[];
  readonly newDeviceLines: readonly NewDeviceLineItem[];
  readonly licenseLines: readonly LicenseLineItem[];
  readonly additionalCostLines: readonly AdditionalCostLineItem[];
  readonly highRic: HighRicSummary;
  readonly counts: {
    readonly inventoryTotal: number;
    readonly retainedCount: number;
    readonly alreadyAesPlusCount: number;
    readonly licensedCount: number;
    readonly replacedCount: number;
    readonly retiredCount: number;
    readonly expansionCount: number;
    readonly highRicAdditionalCount: number;
    readonly reserveCount: number;
    readonly totalNewDevices: number;
    readonly activeFleetCount: number;
    readonly totalFleetCount: number;
    readonly targetMembers: number;
    readonly coveragePercent: number;
    readonly totalCoverageWithReservePercent: number;
  };
  readonly costs: {
    readonly newDevicesListNet: number;
    readonly newDevicesDiscountNet: number;
    readonly newDevicesDiscountGross: number;
    readonly newDevicesNet: number;
    readonly newDevicesGross: number;
    readonly licensesNet: number;
    readonly licensesGross: number;
    readonly additionalCostsNet: number;
    readonly additionalCostsGross: number;
    readonly totalNet: number;
    readonly vatAmount: number;
    readonly totalGross: number;
    readonly vatRate: number;
    readonly discountPercent: number;
  };
}
