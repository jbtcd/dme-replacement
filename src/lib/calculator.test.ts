import { describe, expect, test } from 'bun:test';
import { calculateDmePlan } from './calculator';
import { generateBillOfMaterialsCsv } from './csv';
import { applyPresetToConfig, DEFAULT_CONFIG } from './defaults';

describe('calculateDmePlan', () => {
  test('Minimal preset replaces BOSS 925 V and licenses remaining AES+ models', () => {
    const config = applyPresetToConfig(DEFAULT_CONFIG, 'minimal');
    const result = calculateDmePlan(config);

    // BOSS 925 V: 10 replaced with X16 V
    // s.QUAD X35 V: 50 licensed
    expect(result.counts.inventoryTotal).toBe(60);
    expect(result.counts.totalNewDevices).toBe(10);
    expect(result.counts.retainedCount).toBe(50);
    expect(result.counts.licensedCount).toBe(50);
    expect(result.counts.activeFleetCount).toBe(60);
    expect(result.highRic.coveredByRetained).toBe(10);
    expect(result.highRic.totalNewHighRicDevices).toBe(0);

    const expectedNet = 10 * 429 + 50 * 25;
    expect(result.costs.totalNet).toBeCloseTo(expectedNet, 2);
    expect(result.costs.totalGross).toBeCloseTo(expectedNet * 1.19, 2);
  });

  test('Devices that already have AES+ reduce license cost without shrinking active fleet', () => {
    const config = {
      ...applyPresetToConfig(DEFAULT_CONFIG, 'minimal'),
      inventory: DEFAULT_CONFIG.inventory.map((item) =>
        item.modelId === 'squad-x35'
          ? { ...item, alreadyAesPlusCount: 20 }
          : item,
      ),
    };
    const result = calculateDmePlan(config);

    // 50 retained in fleet, 20 already have AES+ -> only 30 licenses needed!
    expect(result.counts.retainedCount).toBe(50);
    expect(result.counts.alreadyAesPlusCount).toBe(20);
    expect(result.counts.licensedCount).toBe(30);
    expect(result.counts.activeFleetCount).toBe(60);
    expect(result.costs.licensesNet).toBeCloseTo(30 * 25, 2);
  });

  test('alreadyAesPlusCount is clamped to item count and ignored on non-AES+ models', () => {
    const config = {
      ...DEFAULT_CONFIG,
      inventory: DEFAULT_CONFIG.inventory.map((item) => {
        if (item.modelId === 'squad-x35') {
          return { ...item, alreadyAesPlusCount: 999 };
        }
        if (item.modelId === 'boss-925') {
          return { ...item, alreadyAesPlusCount: 50 };
        }
        return item;
      }),
    };
    const result = calculateDmePlan(config);
    const squadX35 = result.inventoryEvaluations.find(
      (e) => e.item.modelId === 'squad-x35',
    );
    const boss925 = result.inventoryEvaluations.find(
      (e) => e.item.modelId === 'boss-925',
    );

    expect(squadX35?.alreadyAesPlusCount).toBe(50);
    expect(squadX35?.licensesNeededCount).toBe(0);
    expect(boss925?.alreadyAesPlusCount).toBe(0);
  });

  test('Reine s.QUAD-Flotte preset replaces all BOSS models and licenses X35 V', () => {
    const configWithExtraBoss = {
      ...DEFAULT_CONFIG,
      inventory: [
        ...DEFAULT_CONFIG.inventory,
        {
          id: 'boss-935',
          modelId: 'boss-935',
          name: 'BOSS 935 V',
          count: 15,
          alreadyAesPlusCount: 0,
          aesLicenseCapable: true,
          isHighRicCapable: false,
          action: 'license' as const,
          replacementModelId: 'squad-x16v',
        },
      ],
    };
    const config = applyPresetToConfig(configWithExtraBoss, 'squad-only');
    const result = calculateDmePlan(config);

    // Replaced: 10 BOSS 925 V + 15 BOSS 935 V = 25 X16 V; Licensed: 50 X35 V
    expect(result.counts.totalNewDevices).toBe(25);
    expect(result.counts.licensedCount).toBe(50);
    expect(result.highRic.coveredByRetained).toBe(10);
    expect(result.costs.totalNet).toBeCloseTo(25 * 429 + 50 * 25, 2);
  });

  test('Bestand komplett neu preset upgrades 10 devices to X36 V without inflating fleet', () => {
    const config = applyPresetToConfig(DEFAULT_CONFIG, 'replace-inventory');
    const result = calculateDmePlan(config);

    expect(result.counts.licensedCount).toBe(0);
    expect(result.counts.totalNewDevices).toBe(60);
    expect(result.counts.activeFleetCount).toBe(60);

    const x16 = result.newDeviceLines.find((l) => l.modelId === 'squad-x16v');
    const x36 = result.newDeviceLines.find((l) => l.modelId === 'squad-x36v');
    expect(x16?.count).toBe(50);
    expect(x36?.count).toBe(10);
    expect(result.costs.totalNet).toBeCloseTo(50 * 429 + 10 * 488, 2);
  });

  test('Vollausstattung preset uses configured targetMembers (e.g. 100 -> 90 X16 V + 10 X36 V)', () => {
    expect(DEFAULT_CONFIG.targetMembers).toBe(0);
    const config = applyPresetToConfig(
      { ...DEFAULT_CONFIG, targetMembers: 100 },
      'full-target',
    );
    const result = calculateDmePlan(config);

    expect(result.counts.totalNewDevices).toBe(100);
    expect(result.counts.activeFleetCount).toBe(100);
    expect(result.counts.coveragePercent).toBeCloseTo(100, 2);

    const x16 = result.newDeviceLines.find((l) => l.modelId === 'squad-x16v');
    const x36 = result.newDeviceLines.find((l) => l.modelId === 'squad-x36v');
    expect(x16?.count).toBe(90);
    expect(x36?.count).toBe(10);
    expect(result.costs.totalNet).toBeCloseTo(90 * 429 + 10 * 488, 2);
  });

  test('Discount applies only to new procurements, not licenses or additional costs', () => {
    const config = {
      ...applyPresetToConfig(DEFAULT_CONFIG, 'minimal'),
      discountPercent: 10,
      additionalCosts: [
        {
          id: 'prog-1',
          name: 'Programmierstation',
          quantity: 2,
          unitNetPrice: 250,
          note: '',
        },
      ],
    };
    const result = calculateDmePlan(config);

    const newList = 10 * 429;
    const expectedDiscount = newList * 0.1;
    const expectedLicenses = 50 * 25;
    const expectedAdditional = 500;

    expect(result.costs.newDevicesListNet).toBeCloseTo(newList, 2);
    expect(result.costs.newDevicesDiscountNet).toBeCloseTo(expectedDiscount, 2);
    expect(result.costs.licensesNet).toBeCloseTo(expectedLicenses, 2);
    expect(result.costs.additionalCostsNet).toBeCloseTo(expectedAdditional, 2);
    expect(result.costs.totalNet).toBeCloseTo(
      newList - expectedDiscount + expectedLicenses + expectedAdditional,
      2,
    );
  });

  test('Percentage and absolute reserve calculation', () => {
    const base = applyPresetToConfig(DEFAULT_CONFIG, 'minimal');

    const pctResult = calculateDmePlan({
      ...base,
      reserveMode: 'percent',
      reserveValue: 10,
    });
    expect(pctResult.counts.reserveCount).toBe(6);
    expect(pctResult.counts.totalNewDevices).toBe(10 + 6);

    const absResult = calculateDmePlan({
      ...base,
      reserveMode: 'absolute',
      reserveValue: 15,
    });
    expect(absResult.counts.reserveCount).toBe(15);
    expect(absResult.counts.totalNewDevices).toBe(10 + 15);
  });

  test('CSV export includes BOM, headers, and German decimals', () => {
    const result = calculateDmePlan(DEFAULT_CONFIG);
    const csv = generateBillOfMaterialsCsv(DEFAULT_CONFIG, result);
    expect(csv.startsWith('\uFEFF')).toBe(true);
    expect(csv).toContain('s.QUAD X16 V');
    expect(csv).toContain('Gesamtkosten');
  });
});
