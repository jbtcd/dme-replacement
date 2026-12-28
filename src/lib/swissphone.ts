export type SwissphoneSeries = 'BOSS' | 's.QUAD' | 'Hurricane';

export interface SwissphoneModelSpec {
  readonly id: string;
  readonly name: string;
  readonly series: SwissphoneSeries;
  readonly aesCapable: boolean;
  readonly isHighRic: boolean;
  readonly defaultNetPrice?: number;
  readonly defaultDescription: string;
}

export const SWISSPHONE_CATALOG: readonly SwissphoneModelSpec[] = [
  // Ältere BOSS-Serie (nicht AES+-fähig, nur ältere Verschlüsselung / DiCal-IDEA)
  {
    id: 'boss-900',
    name: 'BOSS 900 V',
    series: 'BOSS',
    aesCapable: false,
    isHighRic: false,
    defaultDescription: 'Ältere BOSS-Generation (kein AES+)',
  },
  {
    id: 'boss-910',
    name: 'BOSS 910 V',
    series: 'BOSS',
    aesCapable: false,
    isHighRic: false,
    defaultDescription: 'Ältere BOSS-Generation (kein AES+)',
  },
  {
    id: 'boss-920',
    name: 'BOSS 920 V',
    series: 'BOSS',
    aesCapable: false,
    isHighRic: false,
    defaultDescription: 'Ältere BOSS-Generation (kein AES+)',
  },
  {
    id: 'boss-925',
    name: 'BOSS 925 V',
    series: 'BOSS',
    aesCapable: false,
    isHighRic: false,
    defaultDescription: 'Klassischer BOSS-DME (kein AES+)',
  },
  {
    id: 'boss-940',
    name: 'BOSS 940 V',
    series: 'BOSS',
    aesCapable: false,
    isHighRic: false,
    defaultDescription: 'Ältere BOSS-Generation (kein AES+)',
  },

  // AES+-fähige BOSS- & Hurricane-Modelle (verschlüsselte V-Ausführungen)
  {
    id: 'boss-915',
    name: 'BOSS 915 V',
    series: 'BOSS',
    aesCapable: true,
    isHighRic: false,
    defaultNetPrice: 360,
    defaultDescription: 'BOSS-Serie (AES+ per Lizenz)',
  },
  {
    id: 'boss-935',
    name: 'BOSS 935 V',
    series: 'BOSS',
    aesCapable: true,
    isHighRic: false,
    defaultNetPrice: 390,
    defaultDescription: 'BOSS-Serie (AES+ per Lizenz)',
  },
  {
    id: 'hurricane-duo',
    name: 'Hurricane DUO V',
    series: 'Hurricane',
    aesCapable: true,
    isHighRic: false,
    defaultNetPrice: 460,
    defaultDescription: 'Text- & Sprachmelder (AES+-fähig)',
  },

  // s.QUAD-Serie (alle verschlüsselt / V-Ausführungen, AES+-fähig)
  {
    id: 'squad-x15',
    name: 's.QUAD X15 V',
    series: 's.QUAD',
    aesCapable: true,
    isHighRic: false,
    defaultNetPrice: 399,
    defaultDescription: 'Standard-DME (AES+-fähig)',
  },
  {
    id: 'squad-x35',
    name: 's.QUAD X35 V',
    series: 's.QUAD',
    aesCapable: true,
    isHighRic: true,
    defaultNetPrice: 459,
    defaultDescription: 'High-RIC-DME (AES+-fähig)',
  },
  {
    id: 'squad-x16v',
    name: 's.QUAD X16 V',
    series: 's.QUAD',
    aesCapable: true,
    isHighRic: false,
    defaultNetPrice: 429,
    defaultDescription: 'Standard-DME (Set ohne Tasche)',
  },
  {
    id: 'squad-x36v',
    name: 's.QUAD X36 V',
    series: 's.QUAD',
    aesCapable: true,
    isHighRic: true,
    defaultNetPrice: 488,
    defaultDescription: 'High-RIC / Führungskräfte (Set ohne Tasche)',
  },
  {
    id: 'squad-voice',
    name: 's.QUAD Voice V',
    series: 's.QUAD',
    aesCapable: true,
    isHighRic: true,
    defaultNetPrice: 519,
    defaultDescription: 'Sprach- & Textmelder (AES+-fähig)',
  },
  {
    id: 'squad-atex',
    name: 's.QUAD ATEX V',
    series: 's.QUAD',
    aesCapable: true,
    isHighRic: true,
    defaultNetPrice: 599,
    defaultDescription: 'Explosionsgeschützter DME (AES+-fähig)',
  },
  {
    id: 'squad-c35',
    name: 's.QUAD C35 V',
    series: 's.QUAD',
    aesCapable: true,
    isHighRic: true,
    defaultNetPrice: 579,
    defaultDescription: 'Hybrider 2-Wege-DME (AES+-fähig)',
  },
  {
    id: 'squad-c45',
    name: 's.QUAD C45 V',
    series: 's.QUAD',
    aesCapable: true,
    isHighRic: true,
    defaultNetPrice: 629,
    defaultDescription: 'Hybrider 2-Wege-DME mit Rückmeldung (AES+-fähig)',
  },
] as const;

export const SWISSPHONE_AES_MODELS: readonly SwissphoneModelSpec[] =
  SWISSPHONE_CATALOG.filter((model) => model.aesCapable);

export const SWISSPHONE_SERIES_ORDER: readonly SwissphoneSeries[] = [
  'BOSS',
  's.QUAD',
  'Hurricane',
] as const;

const normalizeModelName = (name: string): string =>
  name
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/\s*v$/, '');

export const findSwissphoneModelById = (
  id: string,
): SwissphoneModelSpec | undefined =>
  SWISSPHONE_CATALOG.find((model) => model.id === id);

export const findSwissphoneModelByName = (
  name: string,
): SwissphoneModelSpec | undefined => {
  const normalized = normalizeModelName(name);
  if (normalized.length === 0) {
    return undefined;
  }
  return SWISSPHONE_CATALOG.find(
    (model) => normalizeModelName(model.name) === normalized,
  );
};
