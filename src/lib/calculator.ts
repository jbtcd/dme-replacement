import type {
  AdditionalCostLineItem,
  CalculationResult,
  CalculatorConfig,
  InventoryAction,
  InventoryItemEvaluation,
  LicenseLineItem,
  NewDeviceLineItem,
  TargetModel,
} from './types';

interface ModelBucket {
  readonly fromReplacement: number;
  readonly fromExpansion: number;
  readonly fromHighRicUpgrade: number;
  readonly fromHighRicAdditional: number;
  readonly fromReserve: number;
}

const EMPTY_BUCKET: ModelBucket = {
  fromReplacement: 0,
  fromExpansion: 0,
  fromHighRicUpgrade: 0,
  fromHighRicAdditional: 0,
  fromReserve: 0,
};

const FALLBACK_TARGET_MODEL: TargetModel = {
  id: 'squad-x16v',
  name: 's.QUAD X16 V',
  netPrice: 429,
  description: 'Standard-DME (AES+-fähig)',
  aesCapable: true,
};

const clampNonNegative = (value: number): number =>
  Number.isFinite(value) ? Math.max(0, value) : 0;

const clampPercent = (value: number, max = 100): number =>
  Math.min(max, clampNonNegative(value));

const toNonNegativeInt = (value: number): number =>
  Math.round(clampNonNegative(value));

const resolveTargetModel = (
  models: readonly TargetModel[],
  preferredId: string,
): TargetModel =>
  models.find((model) => model.id === preferredId && model.aesCapable) ??
  models.find((model) => model.aesCapable) ??
  FALLBACK_TARGET_MODEL;

const getBucket = (
  map: Readonly<Record<string, ModelBucket>>,
  modelId: string,
): ModelBucket => map[modelId] ?? EMPTY_BUCKET;

const bucketTotal = (bucket: ModelBucket): number =>
  bucket.fromReplacement +
  bucket.fromExpansion +
  bucket.fromHighRicUpgrade +
  bucket.fromHighRicAdditional +
  bucket.fromReserve;

const addToBucket = (
  map: Readonly<Record<string, ModelBucket>>,
  modelId: string,
  delta: Partial<ModelBucket>,
): Readonly<Record<string, ModelBucket>> => {
  const current = getBucket(map, modelId);
  return {
    ...map,
    [modelId]: {
      fromReplacement: current.fromReplacement + (delta.fromReplacement ?? 0),
      fromExpansion: current.fromExpansion + (delta.fromExpansion ?? 0),
      fromHighRicUpgrade:
        current.fromHighRicUpgrade + (delta.fromHighRicUpgrade ?? 0),
      fromHighRicAdditional:
        current.fromHighRicAdditional + (delta.fromHighRicAdditional ?? 0),
      fromReserve: current.fromReserve + (delta.fromReserve ?? 0),
    },
  };
};

const downgradeBucketsForHighRic = (
  buckets: Readonly<Record<string, ModelBucket>>,
  modelOrder: readonly string[],
  highRicModelId: string,
  preferredSourceModelId: string,
  neededUpgrades: number,
): {
  readonly buckets: Readonly<Record<string, ModelBucket>>;
  readonly upgradedCount: number;
} => {
  if (neededUpgrades <= 0) {
    return { buckets, upgradedCount: 0 };
  }

  const candidateIds = [
    preferredSourceModelId,
    ...modelOrder.filter((id) => id !== preferredSourceModelId),
  ].filter(
    (id, index, arr) => id !== highRicModelId && arr.indexOf(id) === index,
  );

  const reduced = candidateIds.reduce<{
    readonly buckets: Readonly<Record<string, ModelBucket>>;
    readonly remaining: number;
    readonly upgraded: number;
  }>(
    (acc, sourceId) => {
      if (acc.remaining <= 0) {
        return acc;
      }
      const sourceBucket = getBucket(acc.buckets, sourceId);
      const takeExpansion = Math.min(acc.remaining, sourceBucket.fromExpansion);
      const remainingAfterExpansion = acc.remaining - takeExpansion;
      const takeReplacement = Math.min(
        remainingAfterExpansion,
        sourceBucket.fromReplacement,
      );
      const totalTaken = takeExpansion + takeReplacement;

      if (totalTaken <= 0) {
        return acc;
      }

      const nextBuckets: Readonly<Record<string, ModelBucket>> = {
        ...acc.buckets,
        [sourceId]: {
          ...sourceBucket,
          fromExpansion: sourceBucket.fromExpansion - takeExpansion,
          fromReplacement: sourceBucket.fromReplacement - takeReplacement,
        },
      };

      return {
        buckets: nextBuckets,
        remaining: acc.remaining - totalTaken,
        upgraded: acc.upgraded + totalTaken,
      };
    },
    { buckets, remaining: neededUpgrades, upgraded: 0 },
  );

  const bucketsWithHighRic =
    reduced.upgraded > 0
      ? addToBucket(reduced.buckets, highRicModelId, {
          fromHighRicUpgrade: reduced.upgraded,
        })
      : reduced.buckets;

  return {
    buckets: bucketsWithHighRic,
    upgradedCount: reduced.upgraded,
  };
};

export const calculateDmePlan = (
  config: CalculatorConfig,
): CalculationResult => {
  const vatRate = clampNonNegative(config.vatRate);
  const vatMultiplier = 1 + vatRate / 100;
  const discountPercent = clampPercent(config.discountPercent, 100);
  const discountRate = discountPercent / 100;
  const licenseNetPrice = clampNonNegative(config.licenseNetPrice);
  const targetMembers = toNonNegativeInt(config.targetMembers);

  const aesTargetModels = config.targetModels.filter(
    (model) => model.aesCapable,
  );
  const expansionModel = resolveTargetModel(
    aesTargetModels,
    config.expansionTargetModelId,
  );
  const highRicModel = resolveTargetModel(
    aesTargetModels,
    config.highRicTargetModelId,
  );
  const reserveModel = resolveTargetModel(
    aesTargetModels,
    config.reserveTargetModelId,
  );

  const inventoryEvaluations: readonly InventoryItemEvaluation[] =
    config.inventory.map((item) => {
      const count = toNonNegativeInt(item.count);
      const alreadyAesPlusCount = item.aesLicenseCapable
        ? Math.min(count, toNonNegativeInt(item.alreadyAesPlusCount))
        : 0;
      const effectiveAction: InventoryAction =
        !item.aesLicenseCapable && item.action === 'license'
          ? 'replace'
          : item.action;
      const licensesNeededCount =
        effectiveAction === 'license'
          ? Math.max(0, count - alreadyAesPlusCount)
          : 0;
      const replacementModel =
        effectiveAction === 'replace'
          ? resolveTargetModel(aesTargetModels, item.replacementModelId)
          : null;

      return {
        item,
        effectiveAction,
        count,
        alreadyAesPlusCount,
        licensesNeededCount,
        replacementModelName: replacementModel?.name ?? null,
      };
    });

  const inventoryTotal = inventoryEvaluations.reduce(
    (sum, entry) => sum + entry.count,
    0,
  );

  const retainedEvaluations = inventoryEvaluations.filter(
    (entry) => entry.effectiveAction === 'license',
  );
  const retainedCount = retainedEvaluations.reduce(
    (sum, entry) => sum + entry.count,
    0,
  );
  const alreadyAesPlusCount = retainedEvaluations.reduce(
    (sum, entry) => sum + entry.alreadyAesPlusCount,
    0,
  );
  const licensedCount = retainedEvaluations.reduce(
    (sum, entry) => sum + entry.licensesNeededCount,
    0,
  );

  const replacedCount = inventoryEvaluations
    .filter((entry) => entry.effectiveAction === 'replace')
    .reduce((sum, entry) => sum + entry.count, 0);

  const retiredCount = inventoryEvaluations
    .filter((entry) => entry.effectiveAction === 'retire')
    .reduce((sum, entry) => sum + entry.count, 0);

  const retainedHighRicAvailable = retainedEvaluations
    .filter((entry) => entry.item.isHighRicCapable)
    .reduce((sum, entry) => sum + entry.count, 0);

  const bucketsFromReplacements = inventoryEvaluations
    .filter(
      (entry) => entry.effectiveAction === 'replace' && entry.count > 0,
    )
    .reduce<Readonly<Record<string, ModelBucket>>>((acc, entry) => {
      const model = resolveTargetModel(
        aesTargetModels,
        entry.item.replacementModelId,
      );
      return addToBucket(acc, model.id, {
        fromReplacement: entry.count,
      });
    }, {});

  const activeInventoryCount = retainedCount + replacedCount;
  const expansionCount =
    config.demandMode === 'target'
      ? Math.max(0, targetMembers - activeInventoryCount)
      : 0;

  const bucketsAfterExpansion =
    expansionCount > 0
      ? addToBucket(bucketsFromReplacements, expansionModel.id, {
          fromExpansion: expansionCount,
        })
      : bucketsFromReplacements;

  const highRicDemandCount = toNonNegativeInt(config.highRicDemandCount);
  const alreadyTargetedByReplacements = bucketTotal(
    getBucket(bucketsAfterExpansion, highRicModel.id),
  );
  const eligibleRetainedHighRic = config.useRetainedHighRicForDemand
    ? retainedHighRicAvailable
    : 0;
  const coveredByRetained = Math.min(
    highRicDemandCount,
    eligibleRetainedHighRic,
  );
  const remainingHighRicNeed = Math.max(
    0,
    highRicDemandCount - (alreadyTargetedByReplacements + coveredByRetained),
  );

  const modelOrder = aesTargetModels.map((model) => model.id);
  const highRicUpgradeResult = downgradeBucketsForHighRic(
    bucketsAfterExpansion,
    modelOrder,
    highRicModel.id,
    expansionModel.id,
    remainingHighRicNeed,
  );

  const highRicAdditionalCount = Math.max(
    0,
    remainingHighRicNeed - highRicUpgradeResult.upgradedCount,
  );

  const bucketsAfterHighRic =
    highRicAdditionalCount > 0
      ? addToBucket(highRicUpgradeResult.buckets, highRicModel.id, {
          fromHighRicAdditional: highRicAdditionalCount,
        })
      : highRicUpgradeResult.buckets;

  const activeFleetCount =
    retainedCount + replacedCount + expansionCount + highRicAdditionalCount;

  const reserveCount =
    config.reserveMode === 'percent'
      ? Math.ceil(
          activeFleetCount * (clampNonNegative(config.reserveValue) / 100),
        )
      : toNonNegativeInt(config.reserveValue);

  const finalBuckets =
    reserveCount > 0
      ? addToBucket(bucketsAfterHighRic, reserveModel.id, {
          fromReserve: reserveCount,
        })
      : bucketsAfterHighRic;

  const knownModelIds = new Set(aesTargetModels.map((m) => m.id));
  const extraFallbackModels: readonly TargetModel[] = Object.keys(finalBuckets)
    .filter((id) => !knownModelIds.has(id))
    .map(() => FALLBACK_TARGET_MODEL);
  const effectiveModels: readonly TargetModel[] = [
    ...aesTargetModels,
    ...extraFallbackModels,
  ];

  const newDeviceLines: readonly NewDeviceLineItem[] = effectiveModels
    .map((model) => {
      const bucket = getBucket(finalBuckets, model.id);
      const count = bucketTotal(bucket);
      const unitNetPrice = clampNonNegative(model.netPrice);
      const listNetTotal = count * unitNetPrice;
      const discountNetTotal = listNetTotal * discountRate;
      const netTotal = listNetTotal - discountNetTotal;
      const grossTotal = netTotal * vatMultiplier;

      return {
        modelId: model.id,
        modelName: model.name,
        description: model.description,
        count,
        unitNetPrice,
        listNetTotal,
        discountNetTotal,
        netTotal,
        grossTotal,
        breakdown: {
          fromReplacement: bucket.fromReplacement,
          fromExpansion: bucket.fromExpansion,
          fromHighRicUpgrade: bucket.fromHighRicUpgrade,
          fromHighRicAdditional: bucket.fromHighRicAdditional,
          fromReserve: bucket.fromReserve,
        },
      };
    })
    .filter((line) => line.count > 0);

  const licenseLines: readonly LicenseLineItem[] = retainedEvaluations
    .filter((entry) => entry.licensesNeededCount > 0)
    .map((entry) => {
      const netTotal = entry.licensesNeededCount * licenseNetPrice;
      return {
        inventoryId: entry.item.id,
        modelName: entry.item.name,
        count: entry.licensesNeededCount,
        alreadyAesPlusCount: entry.alreadyAesPlusCount,
        unitNetPrice: licenseNetPrice,
        netTotal,
        grossTotal: netTotal * vatMultiplier,
      };
    });

  const additionalCostLines: readonly AdditionalCostLineItem[] =
    config.additionalCosts
      .map((item) => {
        const quantity = toNonNegativeInt(item.quantity);
        const unitNetPrice = clampNonNegative(item.unitNetPrice);
        const netTotal = quantity * unitNetPrice;
        return {
          id: item.id,
          name: item.name.trim() || 'Nebenkostenposition',
          note: item.note,
          quantity,
          unitNetPrice,
          netTotal,
          grossTotal: netTotal * vatMultiplier,
        };
      })
      .filter((line) => line.quantity > 0 || line.unitNetPrice > 0);

  const totalNewDevices = newDeviceLines.reduce(
    (sum, line) => sum + line.count,
    0,
  );
  const totalFleetCount = retainedCount + totalNewDevices;

  const newDevicesListNet = newDeviceLines.reduce(
    (sum, line) => sum + line.listNetTotal,
    0,
  );
  const newDevicesDiscountNet = newDeviceLines.reduce(
    (sum, line) => sum + line.discountNetTotal,
    0,
  );
  const newDevicesDiscountGross = newDevicesDiscountNet * vatMultiplier;
  const newDevicesNet = newDeviceLines.reduce(
    (sum, line) => sum + line.netTotal,
    0,
  );
  const newDevicesGross = newDevicesNet * vatMultiplier;

  const licensesNet = licenseLines.reduce((sum, line) => sum + line.netTotal, 0);
  const licensesGross = licensesNet * vatMultiplier;

  const additionalCostsNet = additionalCostLines.reduce(
    (sum, line) => sum + line.netTotal,
    0,
  );
  const additionalCostsGross = additionalCostsNet * vatMultiplier;

  const totalNet = newDevicesNet + licensesNet + additionalCostsNet;
  const vatAmount = totalNet * (vatRate / 100);
  const totalGross = totalNet + vatAmount;

  const coveragePercent =
    targetMembers > 0 ? (activeFleetCount / targetMembers) * 100 : 0;
  const totalCoverageWithReservePercent =
    targetMembers > 0 ? (totalFleetCount / targetMembers) * 100 : 0;

  const highRicBucket = getBucket(finalBuckets, highRicModel.id);
  const totalNewHighRicDevices = bucketTotal(highRicBucket);
  const totalFleetHighRicDevices =
    retainedHighRicAvailable + totalNewHighRicDevices;

  return {
    inventoryEvaluations,
    newDeviceLines,
    licenseLines,
    additionalCostLines,
    highRic: {
      demandCount: highRicDemandCount,
      targetModelId: highRicModel.id,
      targetModelName: highRicModel.name,
      retainedHighRicAvailable,
      coveredByRetained,
      alreadyTargetedByReplacements,
      upgradedFromStandard: highRicUpgradeResult.upgradedCount,
      newlyAddedDevices: highRicAdditionalCount,
      totalNewHighRicDevices,
      totalFleetHighRicDevices,
    },
    counts: {
      inventoryTotal,
      retainedCount,
      alreadyAesPlusCount,
      licensedCount,
      replacedCount,
      retiredCount,
      expansionCount,
      highRicAdditionalCount,
      reserveCount,
      totalNewDevices,
      activeFleetCount,
      totalFleetCount,
      targetMembers,
      coveragePercent,
      totalCoverageWithReservePercent,
    },
    costs: {
      newDevicesListNet,
      newDevicesDiscountNet,
      newDevicesDiscountGross,
      newDevicesNet,
      newDevicesGross,
      licensesNet,
      licensesGross,
      additionalCostsNet,
      additionalCostsGross,
      totalNet,
      vatAmount,
      totalGross,
      vatRate,
      discountPercent,
    },
  };
};
