import type { CalculationResult, CalculatorConfig } from './types';

const escapeCsvField = (value: string | number): string => {
  const str = String(value);
  if (/[;"\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
};

const formatCsvNumber = (value: number): string =>
  value.toFixed(2).replace('.', ',');

export const generateBillOfMaterialsCsv = (
  config: CalculatorConfig,
  result: CalculationResult,
): string => {
  const header = [
    'Kategorie',
    'Position',
    'Beschreibung / Hinweis',
    'Menge',
    'Einzelpreis Netto (EUR)',
    'Listenpreis Netto (EUR)',
    'Rabatt Netto (EUR)',
    'Gesamt Netto (EUR)',
    `MwSt. (${config.vatRate} %) (EUR)`,
    'Gesamt Brutto (EUR)',
  ];

  const newDeviceRows = result.newDeviceLines.map((line) => {
    const details = [
      line.description,
      line.breakdown.fromReplacement > 0
        ? `Ersatz: ${line.breakdown.fromReplacement}`
        : null,
      line.breakdown.fromExpansion > 0
        ? `Aufstockung: ${line.breakdown.fromExpansion}`
        : null,
      line.breakdown.fromHighRicUpgrade > 0
        ? `High-RIC-Upgrade: ${line.breakdown.fromHighRicUpgrade}`
        : null,
      line.breakdown.fromHighRicAdditional > 0
        ? `High-RIC-Zusatz: ${line.breakdown.fromHighRicAdditional}`
        : null,
      line.breakdown.fromReserve > 0
        ? `Reserve: ${line.breakdown.fromReserve}`
        : null,
    ]
      .filter((part): part is string => Boolean(part))
      .join(' | ');

    const vat = line.grossTotal - line.netTotal;
    return [
      'Neubeschaffung',
      line.modelName,
      details,
      line.count,
      formatCsvNumber(line.unitNetPrice),
      formatCsvNumber(line.listNetTotal),
      formatCsvNumber(-line.discountNetTotal),
      formatCsvNumber(line.netTotal),
      formatCsvNumber(vat),
      formatCsvNumber(line.grossTotal),
    ];
  });

  const licenseRows = result.licenseLines.map((line) => {
    const vat = line.grossTotal - line.netTotal;
    const note =
      line.alreadyAesPlusCount > 0
        ? `Nachrüstung (${line.alreadyAesPlusCount} bereits mit AES+)`
        : 'Bestandsgerät per Lizenz umrüsten';
    return [
      'AES+ Lizenz',
      `${line.modelName} (AES+ Nachrüstung)`,
      note,
      line.count,
      formatCsvNumber(line.unitNetPrice),
      formatCsvNumber(line.netTotal),
      formatCsvNumber(0),
      formatCsvNumber(line.netTotal),
      formatCsvNumber(vat),
      formatCsvNumber(line.grossTotal),
    ];
  });

  const additionalRows = result.additionalCostLines.map((line) => {
    const vat = line.grossTotal - line.netTotal;
    return [
      'Nebenkosten',
      line.name,
      line.note,
      line.quantity,
      formatCsvNumber(line.unitNetPrice),
      formatCsvNumber(line.netTotal),
      formatCsvNumber(0),
      formatCsvNumber(line.netTotal),
      formatCsvNumber(vat),
      formatCsvNumber(line.grossTotal),
    ];
  });

  const summaryRows: readonly (readonly (string | number)[])[] = [
    [],
    [
      'Summe',
      'Gesamtkosten',
      `Aktive Flotte: ${result.counts.activeFleetCount} | Bereits AES+: ${result.counts.alreadyAesPlusCount} | Reserve: ${result.counts.reserveCount} | Gesamt: ${result.counts.totalFleetCount} | Mitglieder: ${result.counts.targetMembers}`,
      result.counts.totalNewDevices + result.counts.licensedCount,
      '',
      formatCsvNumber(
        result.costs.newDevicesListNet +
          result.costs.licensesNet +
          result.costs.additionalCostsNet,
      ),
      formatCsvNumber(-result.costs.newDevicesDiscountNet),
      formatCsvNumber(result.costs.totalNet),
      formatCsvNumber(result.costs.vatAmount),
      formatCsvNumber(result.costs.totalGross),
    ],
  ];

  const allRows = [
    header,
    ...newDeviceRows,
    ...licenseRows,
    ...additionalRows,
    ...summaryRows,
  ];

  const csvBody = allRows
    .map((row) => row.map(escapeCsvField).join(';'))
    .join('\r\n');

  return `\uFEFF${csvBody}`;
};

export const triggerCsvDownload = (csvContent: string, filename: string): void => {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
