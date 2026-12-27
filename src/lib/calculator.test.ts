import { describe, expect, test } from 'bun:test';
import { calculateDmePlan } from './calculator';
import { generateBillOfMaterialsCsv } from './csv';
import { applyPresetToConfig, DEFAULT_CONFIG } from './defaults';

describe('calculateDmePlan', () => {
  test('Minimal preset replaces BOSS 925 and licenses remaining AES+ models', () => {
    const config = applyPresetToConfig(DEFAULT_CONFIG, 'minimal');
    const result = calculateDmePlan(config);

    // BOSS 925: 143 replaced with X16 V
    // s.QUAD X35 (111) + BOSS 935 (36) + BOSS 915 (8) = 155 licensed
    expect(result.counts.inventoryTotal).toBe(298);
    expect(result.counts.totalNewDevices).toBe(143);
    expect(result.counts.retainedCount).toBe(155);
    expect(result.counts.licensedCount).toBe(155);
    expect(result.counts.activeFleetCount).toBe(298);
    expect(result.highRic.coveredByRetained).toBe(25);
    expect(result.highRic.totalNewHighRicDevices).toBe(0);

    const expectedNet = 143 * 429 + 155 * 25;
    expect(result.costs.totalNet).toBeCloseTo(expectedNet, 2);
    expect(result.costs.totalGross).toBeCloseTo(expectedNet * 1.19, 2);
  });

  test('Devices that already have AES+ reduce license cost without shrinking active fleet', () => {
    const config = {
      ...applyPresetToConfig(DEFAULT_CONFIG, 'minimal'),
      inventory: DEFAULT_CONFIG.inventory.map((item) =>
        item.modelId === 'squad-x35'
          ? { ...item, alreadyAesPlusCount: 40 }
          : item,
      ),
    };
    const result = calculateDmePlan(config);

    // 155 retained in fleet, 40 already have AES+ -> only 115 licenses needed!
    expect(result.counts.retainedCount).toBe(155);
    expect(result.counts.alreadyAesPlusCount).toBe(40);
    expect(result.counts.licensedCount).toBe(115);
    expect(result.counts.activeFleetCount).toBe(298);
    expect(result.costs.licensesNet).toBeCloseTo(115 * 25, 2);
  });

  test('alreadyAesPlusCount is clamped to item count and ignored on non-AES+ models', () => {
    const config = {
      ...DEFAULT_CONFIG,
      inventory: DEFAULT_CONFIG.inventory.map((item) => {
        if (item.modelId === 'boss-915') {
          return { ...item, alreadyAesPlusCount: 999 };
        }
        if (item.modelId === 'boss-925') {
          return { ...item, alreadyAesPlusCount: 50 };
        }
        return item;
      }),
    };
    const result = calculateDmePlan(config);
    const boss915 = result.inventoryEvaluations.find(
      (e) => e.item.modelId === 'boss-915',
    );
    const boss925 = result.inventoryEvaluations.find(
      (e) => e.item.modelId === 'boss-925',
    );

    expect(boss915?.alreadyAesPlusCount).toBe(8);
    expect(boss915?.licensesNeededCount).toBe(0);
    expect(boss925?.alreadyAesPlusCount).toBe(0);
  });

  test('Reine s.QUAD-Flotte preset replaces all BOSS models and licenses X35', () => {
    const config = applyPresetToConfig(DEFAULT_CONFIG, 'squad-only');
    const result = calculateDmePlan(config);

    // Replaced: 143 + 36 + 8 = 187 X16 V; Licensed: 111 X35
    expect(result.counts.totalNewDevices).toBe(187);
    expect(result.counts.licensedCount).toBe(111);
    expect(result.highRic.coveredByRetained).toBe(25);
    expect(result.costs.totalNet).toBeCloseTo(187 * 429 + 111 * 25, 2);
  });

  test('Bestand komplett neu preset upgrades 25 devices to X36 V without inflating fleet', () => {
    const config = applyPresetToConfig(DEFAULT_CONFIG, 'replace-inventory');
    const result = calculateDmePlan(config);

    expect(result.counts.licensedCount).toBe(0);
    expect(result.counts.totalNewDevices).toBe(298);
    expect(result.counts.activeFleetCount).toBe(298);

    const x16 = result.newDeviceLines.find((l) => l.modelId === 'squad-x16v');
    const x36 = result.newDeviceLines.find((l) => l.modelId === 'squad-x36v');
    expect(x16?.count).toBe(273);
    expect(x36?.count).toBe(25);
    expect(result.costs.totalNet).toBeCloseTo(273 * 429 + 25 * 488, 2);
  });

  test('Vollausstattung 420 neu preset reaches exactly 420 devices (395 X16 + 25 X36)', () => {
    const config = applyPresetToConfig(DEFAULT_CONFIG, 'full-420');
    const result = calculateDmePlan(config);

    expect(result.counts.totalNewDevices).toBe(420);
    expect(result.counts.activeFleetCount).toBe(420);
    expect(result.counts.coveragePercent).toBeCloseTo(100, 2);

    const x16 = result.newDeviceLines.find((l) => l.modelId === 'squad-x16v');
    const x36 = result.newDeviceLines.find((l) => l.modelId === 'squad-x36v');
    expect(x16?.count).toBe(395);
    expect(x36?.count).toBe(25);
    expect(result.costs.totalNet).toBeCloseTo(395 * 429 + 25 * 488, 2);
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

    const newList = 143 * 429;
    const expectedDiscount = newList * 0.1;
    const expectedLicenses = 155 * 25;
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
    expect(pctResult.counts.reserveCount).toBe(30);
    expect(pctResult.counts.totalNewDevices).toBe(143 + 30);

    const absResult = calculateDmePlan({
      ...base,
      reserveMode: 'absolute',
      reserveValue: 15,
    });
    expect(absResult.counts.reserveCount).toBe(15);
    expect(absResult.counts.totalNewDevices).toBe(143 + 15);
  });

  test('CSV export includes BOM, headers, and German decimals', () => {
    const result = calculateDmePlan(DEFAULT_CONFIG);
    const csv = generateBillOfMaterialsCsv(DEFAULT_CONFIG, result);
    expect(csv.startsWith('\uFEFF')).toBe(true);
    expect(csv).toContain('s.QUAD X16 V');
    expect(csv).toContain('Gesamtkosten');
  });
});
