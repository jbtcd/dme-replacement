import { describe, expect, test } from 'bun:test';
import { DEFAULT_CONFIG } from './defaults';
import {
  createShareUrl,
  decodeConfigFromToken,
  encodeConfigToToken,
  extractConfigFromUrl,
  sanitizeConfig,
} from './persistence';

describe('persistence and URL sharing', () => {
  test('round-trips UTF-8 config through Base64URL token', () => {
    const customConfig = {
      ...DEFAULT_CONFIG,
      discountPercent: 12.5,
      inventory: DEFAULT_CONFIG.inventory.map((item) =>
        item.modelId === 'squad-x35'
          ? { ...item, alreadyAesPlusCount: 25 }
          : item,
      ),
      additionalCosts: [
        {
          id: 'c1',
          name: 'Programmiergerät & Zubehör (Übung)',
          quantity: 2,
          unitNetPrice: 199.5,
          note: 'inkl. Straßen-Kfz-Halterung',
        },
      ],
    };

    const token = encodeConfigToToken(customConfig);
    const decoded = decodeConfigFromToken(token);
    expect(decoded).toEqual(customConfig);
  });

  test('creates and extracts share URL via hash', () => {
    const customConfig = {
      ...DEFAULT_CONFIG,
      targetMembers: 450,
      demandMode: 'target' as const,
    };

    const shareUrl = createShareUrl(
      customConfig,
      'https://jbtcd.github.io/dme-replacement/',
    );
    expect(shareUrl).toContain('#cfg=');

    const extracted = extractConfigFromUrl(shareUrl);
    expect(extracted).toEqual(customConfig);
  });

  test('deduplicates inventory models and filters non-AES+ target models', () => {
    const sanitized = sanitizeConfig({
      targetModels: [
        { id: 'boss-925', name: 'BOSS 925', netPrice: 200, description: '' },
        { id: 'squad-x16v', name: 's.QUAD X16 V', netPrice: 429, description: '' },
      ],
      inventory: [
        { id: 'boss-925', modelId: 'boss-925', count: 50, action: 'license' },
        { id: 'boss-925', modelId: 'boss-925', count: 20, action: 'replace' },
        {
          id: 'squad-x35',
          modelId: 'squad-x35',
          count: 10,
          alreadyAesPlusCount: 50,
          action: 'license',
        },
      ],
    });

    // BOSS 925 V filtered out of target models (not AES+-capable)
    expect(sanitized?.targetModels.map((m) => m.id)).toEqual(['squad-x16v']);
    // Duplicate BOSS 925 V deduplicated & normalized to encrypted V names
    expect(sanitized?.inventory.length).toBe(2);
    expect(sanitized?.inventory[0]?.name).toBe('BOSS 925 V');
    expect(sanitized?.inventory[0]?.action).toBe('replace');
    expect(sanitized?.inventory[1]?.name).toBe('s.QUAD X35 V');
    // alreadyAesPlusCount clamped to count (10)
    expect(sanitized?.inventory[1]?.alreadyAesPlusCount).toBe(10);
  });

  test('returns null for malformed tokens', () => {
    expect(decodeConfigFromToken('not-valid-base64!!!')).toBeNull();
    expect(sanitizeConfig(null)).toBeNull();
  });
});
