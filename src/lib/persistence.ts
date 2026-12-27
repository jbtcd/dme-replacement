import { DEFAULT_CONFIG } from './defaults';
import {
  findSwissphoneModelById,
  findSwissphoneModelByName,
  SWISSPHONE_CATALOG,
} from './swissphone';
import type {
  AdditionalCostItem,
  CalculatorConfig,
  DemandMode,
  InventoryAction,
  InventoryItem,
  PriceDisplayMode,
  ReserveMode,
  ScenarioSnapshot,
  TargetModel,
} from './types';

export const STORAGE_KEY_CONFIG = 'dme-aes-calculator-config-v2';
export const STORAGE_KEY_SNAPSHOTS = 'dme-aes-calculator-snapshots-v2';
export const URL_CONFIG_PARAM = 'cfg';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const asFiniteNumber = (value: unknown, fallback: number): number =>
  typeof value === 'number' && Number.isFinite(value) ? value : fallback;

const asBoolean = (value: unknown, fallback: boolean): boolean =>
  typeof value === 'boolean' ? value : fallback;

const asString = (value: unknown, fallback: string): string =>
  typeof value === 'string' ? value : fallback;

const asPriceDisplayMode = (
  value: unknown,
  fallback: PriceDisplayMode,
): PriceDisplayMode => (value === 'gross' || value === 'net' ? value : fallback);

const asReserveMode = (value: unknown, fallback: ReserveMode): ReserveMode =>
  value === 'percent' || value === 'absolute' ? value : fallback;

const asDemandMode = (value: unknown, fallback: DemandMode): DemandMode =>
  value === 'maintain' || value === 'target' ? value : fallback;

const asInventoryAction = (
  value: unknown,
  fallback: InventoryAction,
): InventoryAction =>
  value === 'license' || value === 'replace' || value === 'retire'
    ? value
    : fallback;

const parseTargetModels = (value: unknown): readonly TargetModel[] => {
  if (!Array.isArray(value)) {
    return DEFAULT_CONFIG.targetModels;
  }

  const parsed = value
    .filter(isRecord)
    .map((entry): TargetModel | null => {
      const rawId = asString(entry.id, '').trim();
      const rawName = asString(entry.name, '').trim();
      const catalogMatch =
        findSwissphoneModelById(rawId) ?? findSwissphoneModelByName(rawName);

      // Nur AES+-fähige Zielmodelle zulassen
      if (catalogMatch && !catalogMatch.aesCapable) {
        return null;
      }

      const id = catalogMatch?.id ?? rawId;
      if (id.length === 0) {
        return null;
      }

      return {
        id,
        name: catalogMatch?.name ?? (rawName || id),
        netPrice: Math.max(
          0,
          asFiniteNumber(entry.netPrice, catalogMatch?.defaultNetPrice ?? 429),
        ),
        description: asString(
          entry.description,
          catalogMatch?.defaultDescription ?? '',
        ),
        aesCapable: true,
      };
    })
    .filter((model): model is TargetModel => model !== null)
    .filter(
      (model, index, list) =>
        list.findIndex((other) => other.id === model.id) === index,
    );

  return parsed.length > 0 ? parsed : DEFAULT_CONFIG.targetModels;
};

const parseInventory = (
  value: unknown,
  fallbackTargetModelId: string,
): readonly InventoryItem[] => {
  if (!Array.isArray(value)) {
    return DEFAULT_CONFIG.inventory;
  }

  const parsed = value
    .filter(isRecord)
    .map((entry): InventoryItem | null => {
      const rawModelId = asString(entry.modelId, asString(entry.id, '')).trim();
      const rawName = asString(entry.name, '').trim();
      const spec =
        findSwissphoneModelById(rawModelId) ??
        findSwissphoneModelByName(rawName) ??
        SWISSPHONE_CATALOG[0];

      if (!spec) {
        return null;
      }

      const rawCount =
        entry.count !== undefined ? entry.count : entry.knownCount;
      const count = Math.max(0, Math.round(asFiniteNumber(rawCount, 0)));
      const alreadyAesPlusCount = spec.aesCapable
        ? Math.min(
            count,
            Math.max(
              0,
              Math.round(asFiniteNumber(entry.alreadyAesPlusCount, 0)),
            ),
          )
        : 0;

      const rawAction = asInventoryAction(
        entry.action,
        spec.aesCapable ? 'license' : 'replace',
      );
      const action: InventoryAction =
        !spec.aesCapable && rawAction === 'license' ? 'replace' : rawAction;

      return {
        id: spec.id,
        modelId: spec.id,
        name: spec.name,
        count,
        alreadyAesPlusCount,
        aesLicenseCapable: spec.aesCapable,
        isHighRicCapable: spec.isHighRic,
        action,
        replacementModelId: asString(
          entry.replacementModelId,
          fallbackTargetModelId,
        ),
      };
    })
    .filter((item): item is InventoryItem => item !== null)
    // Jeder Meldertyp darf nur einmal vorkommen
    .filter(
      (item, index, list) =>
        list.findIndex((other) => other.modelId === item.modelId) === index,
    );

  return parsed;
};

const parseAdditionalCosts = (
  value: unknown,
): readonly AdditionalCostItem[] => {
  if (!Array.isArray(value)) {
    return [];
  }
  return value.filter(isRecord).map((entry, index): AdditionalCostItem => ({
    id: asString(entry.id, `cost-${index + 1}`),
    name: asString(entry.name, `Nebenkosten ${index + 1}`),
    quantity: Math.max(0, Math.round(asFiniteNumber(entry.quantity, 1))),
    unitNetPrice: Math.max(0, asFiniteNumber(entry.unitNetPrice, 0)),
    note: asString(entry.note, ''),
  }));
};

export const sanitizeConfig = (raw: unknown): CalculatorConfig | null => {
  if (!isRecord(raw)) {
    return null;
  }

  const targetModels = parseTargetModels(raw.targetModels);
  const firstModelId =
    targetModels[0]?.id ?? DEFAULT_CONFIG.expansionTargetModelId;
  const secondModelId =
    targetModels[1]?.id ??
    targetModels[0]?.id ??
    DEFAULT_CONFIG.highRicTargetModelId;

  const ensureModelId = (id: string, fallback: string): string =>
    targetModels.some((model) => model.id === id) ? id : fallback;

  return {
    vatRate: Math.max(0, asFiniteNumber(raw.vatRate, DEFAULT_CONFIG.vatRate)),
    priceDisplayMode: asPriceDisplayMode(
      raw.priceDisplayMode,
      DEFAULT_CONFIG.priceDisplayMode,
    ),
    discountPercent: Math.min(
      30,
      Math.max(
        0,
        asFiniteNumber(raw.discountPercent, DEFAULT_CONFIG.discountPercent),
      ),
    ),
    licenseNetPrice: Math.max(
      0,
      asFiniteNumber(raw.licenseNetPrice, DEFAULT_CONFIG.licenseNetPrice),
    ),
    reserveMode: asReserveMode(raw.reserveMode, DEFAULT_CONFIG.reserveMode),
    reserveValue: Math.max(
      0,
      asFiniteNumber(raw.reserveValue, DEFAULT_CONFIG.reserveValue),
    ),
    reserveTargetModelId: ensureModelId(
      asString(raw.reserveTargetModelId, firstModelId),
      firstModelId,
    ),
    targetMembers: Math.max(
      0,
      Math.round(
        asFiniteNumber(raw.targetMembers, DEFAULT_CONFIG.targetMembers),
      ),
    ),
    demandMode: asDemandMode(raw.demandMode, DEFAULT_CONFIG.demandMode),
    expansionTargetModelId: ensureModelId(
      asString(raw.expansionTargetModelId, firstModelId),
      firstModelId,
    ),
    highRicDemandCount: Math.max(
      0,
      Math.round(
        asFiniteNumber(
          raw.highRicDemandCount,
          DEFAULT_CONFIG.highRicDemandCount,
        ),
      ),
    ),
    highRicTargetModelId: ensureModelId(
      asString(raw.highRicTargetModelId, secondModelId),
      secondModelId,
    ),
    useRetainedHighRicForDemand: asBoolean(
      raw.useRetainedHighRicForDemand,
      DEFAULT_CONFIG.useRetainedHighRicForDemand,
    ),
    targetModels,
    inventory: parseInventory(raw.inventory, firstModelId),
    additionalCosts: parseAdditionalCosts(raw.additionalCosts),
  };
};

const bytesToBase64Url = (bytes: Uint8Array): string => {
  const binary = Array.from(bytes, (byte) => String.fromCharCode(byte)).join(
    '',
  );
  return btoa(binary)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
};

const base64UrlToBytes = (encoded: string): Uint8Array => {
  const normalized = encoded.replace(/-/g, '+').replace(/_/g, '/');
  const paddingLength = (4 - (normalized.length % 4)) % 4;
  const padded = `${normalized}${'='.repeat(paddingLength)}`;
  const binary = atob(padded);
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
};

export const encodeConfigToToken = (config: CalculatorConfig): string => {
  const json = JSON.stringify(config);
  const bytes = new TextEncoder().encode(json);
  return bytesToBase64Url(bytes);
};

export const decodeConfigFromToken = (
  token: string,
): CalculatorConfig | null => {
  try {
    const trimmed = token.trim();
    if (trimmed.length === 0) {
      return null;
    }
    const bytes = base64UrlToBytes(trimmed);
    const json = new TextDecoder().decode(bytes);
    const parsed: unknown = JSON.parse(json);
    return sanitizeConfig(parsed);
  } catch {
    return null;
  }
};

export const createShareUrl = (
  config: CalculatorConfig,
  currentHref: string,
): string => {
  const token = encodeConfigToToken(config);
  const url = new URL(currentHref);
  url.searchParams.delete(URL_CONFIG_PARAM);
  url.hash = `${URL_CONFIG_PARAM}=${token}`;
  return url.toString();
};

export const extractConfigFromUrl = (
  href: string,
): CalculatorConfig | null => {
  try {
    const url = new URL(href);
    const hashRaw = url.hash.startsWith('#') ? url.hash.slice(1) : url.hash;
    const hashParams = new URLSearchParams(hashRaw);
    const hashToken = hashParams.get(URL_CONFIG_PARAM);
    if (hashToken) {
      return decodeConfigFromToken(hashToken);
    }

    const queryToken = url.searchParams.get(URL_CONFIG_PARAM);
    if (queryToken) {
      return decodeConfigFromToken(queryToken);
    }

    return null;
  } catch {
    return null;
  }
};

export const loadConfigFromStorage = (): CalculatorConfig | null => {
  if (typeof window === 'undefined') {
    return null;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_CONFIG);
    if (!raw) {
      return null;
    }
    const parsed: unknown = JSON.parse(raw);
    return sanitizeConfig(parsed);
  } catch {
    return null;
  }
};

export const saveConfigToStorage = (config: CalculatorConfig): void => {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.setItem(STORAGE_KEY_CONFIG, JSON.stringify(config));
  } catch {
    // Ignore storage quota / private mode errors gracefully
  }
};

export const loadSnapshotsFromStorage = (): readonly ScenarioSnapshot[] => {
  if (typeof window === 'undefined') {
    return [];
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_SNAPSHOTS);
    if (!raw) {
      return [];
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed
      .filter(isRecord)
      .map((entry, index): ScenarioSnapshot | null => {
        const config = sanitizeConfig(entry.config);
        if (!config) {
          return null;
        }
        return {
          id: asString(entry.id, `snap-${index + 1}`),
          name: asString(entry.name, `Szenario ${index + 1}`),
          createdAt: asString(entry.createdAt, new Date().toISOString()),
          config,
        };
      })
      .filter((item): item is ScenarioSnapshot => item !== null)
      .slice(0, 4);
  } catch {
    return [];
  }
};

export const saveSnapshotsToStorage = (
  snapshots: readonly ScenarioSnapshot[],
): void => {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.setItem(
      STORAGE_KEY_SNAPSHOTS,
      JSON.stringify(snapshots.slice(0, 4)),
    );
  } catch {
    // Ignore storage quota / private mode errors gracefully
  }
};
