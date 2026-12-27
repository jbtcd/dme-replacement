import type { PriceDisplayMode } from './types';

const currencyFormatter = new Intl.NumberFormat('de-DE', {
  style: 'currency',
  currency: 'EUR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const integerFormatter = new Intl.NumberFormat('de-DE', {
  maximumFractionDigits: 0,
});

const percentFormatter = new Intl.NumberFormat('de-DE', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

export const formatCurrency = (value: number): string =>
  currencyFormatter.format(Number.isFinite(value) ? value : 0);

export const formatInteger = (value: number): string =>
  integerFormatter.format(Number.isFinite(value) ? Math.round(value) : 0);

export const formatPercent = (value: number): string =>
  `${percentFormatter.format(Number.isFinite(value) ? value : 0)} %`;

export const pickPrimarySecondaryAmount = (
  net: number,
  gross: number,
  mode: PriceDisplayMode,
): {
  readonly primary: number;
  readonly primaryLabel: 'Brutto' | 'Netto';
  readonly secondary: number;
  readonly secondaryLabel: 'Brutto' | 'Netto';
} =>
  mode === 'gross'
    ? {
        primary: gross,
        primaryLabel: 'Brutto',
        secondary: net,
        secondaryLabel: 'Netto',
      }
    : {
        primary: net,
        primaryLabel: 'Netto',
        secondary: gross,
        secondaryLabel: 'Brutto',
      };
