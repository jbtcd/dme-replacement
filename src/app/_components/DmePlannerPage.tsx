'use client';

import { Download, Printer } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/atoms/Button';
import { Card } from '@/components/atoms/Card';
import { Checkbox } from '@/components/atoms/Checkbox';
import { PresetBar } from '@/components/molecules/PresetBar';
import type { PresetBarOption } from '@/components/molecules/PresetBar.types';
import { StatusBanner } from '@/components/molecules/StatusBanner';
import { StepHeader } from '@/components/molecules/StepHeader';
import { WizardStepper } from '@/components/molecules/WizardStepper';
import { AdditionalCostsSection } from '@/components/organisms/AdditionalCostsSection';
import { AesLegalNotice } from '@/components/organisms/AesLegalNotice';
import { CostBreakdownSection } from '@/components/organisms/CostBreakdownSection';
import { DemandSection } from '@/components/organisms/DemandSection';
import { DiscountTaxSettingsSection } from '@/components/organisms/DiscountTaxSettingsSection';
import { InventorySection } from '@/components/organisms/InventorySection';
import { KpiCards } from '@/components/organisms/KpiCards';
import { LicensePriceSection } from '@/components/organisms/LicensePriceSection';
import { PlannerFooter } from '@/components/organisms/PlannerFooter';
import { PlannerHeader } from '@/components/organisms/PlannerHeader';
import { PrintReport } from '@/components/organisms/PrintReport';
import { ScenarioComparisonSection } from '@/components/organisms/ScenarioComparisonSection';
import { SettingsModal } from '@/components/organisms/SettingsModal';
import type { SettingsTab } from '@/components/organisms/SettingsModal.types';
import { TargetModelsSection } from '@/components/organisms/TargetModelsSection';
import { PlannerTemplate } from '@/components/templates/PlannerTemplate';
import { calculateDmePlan } from '@/lib/calculator';
import { generateBillOfMaterialsCsv, triggerCsvDownload } from '@/lib/csv';
import { applyPresetToConfig, PRESET_DEFINITIONS } from '@/lib/defaults';
import { formatInteger } from '@/lib/format';
import {
  createShareUrl,
  extractConfigFromUrl,
  loadConfigFromStorage,
  loadSnapshotsFromStorage,
  saveConfigToStorage,
  saveSnapshotsToStorage,
} from '@/lib/persistence';
import type {
  CalculatorConfig,
  PresetId,
  ScenarioSnapshot,
} from '@/lib/types';
import type {
  DmePlannerPageProps,
  WizardStepDefinition,
  WizardStepId,
} from './DmePlannerPage.types';

const MAX_COMPARISON_SNAPSHOTS = 3;

const WIZARD_STEPS: readonly WizardStepDefinition[] = [
  {
    id: 'inventory',
    number: 1,
    shortLabel: 'Bestand',
    heading: 'Was habe ich?',
    description:
      'Lege für jedes vorhandene Modell fest, ob es per Lizenz nachgerüstet, ersetzt oder ausgesondert wird.',
  },
  {
    id: 'goal',
    number: 2,
    shortLabel: 'Ziel',
    heading: 'Was ist das Ziel?',
    description:
      'Bestimme Ziel-Ausstattung, High-RIC-Bedarf, Reservebestand und einmalige Nebenkosten.',
  },
  {
    id: 'result',
    number: 3,
    shortLabel: 'Ergebnis',
    heading: 'Ergebnis & Stückliste',
    description:
      'Übersicht aller Kosten und Stückzahlen — bereit für CSV- und PDF-Export.',
  },
] as const;

const detectActivePreset = (config: CalculatorConfig): PresetId | null => {
  const matched = PRESET_DEFINITIONS.find((preset) => {
    if (preset.requiresTargetMembers && config.targetMembers <= 0) {
      return false;
    }
    const candidate = applyPresetToConfig(config, preset.id);
    return (
      candidate.demandMode === config.demandMode &&
      candidate.targetMembers === config.targetMembers &&
      candidate.highRicDemandCount === config.highRicDemandCount &&
      candidate.useRetainedHighRicForDemand ===
        config.useRetainedHighRicForDemand &&
      candidate.inventory.length === config.inventory.length &&
      candidate.inventory.every((item, index) => {
        const currentItem = config.inventory[index];
        return (
          currentItem !== undefined &&
          currentItem.action === item.action &&
          (currentItem.action !== 'replace' ||
            currentItem.replacementModelId === item.replacementModelId)
        );
      })
    );
  });

  return matched?.id ?? null;
};

export function DmePlannerPage({ initialConfig }: DmePlannerPageProps) {
  const [config, setConfig] = useState<CalculatorConfig>(initialConfig);
  const [snapshots, setSnapshots] = useState<readonly ScenarioSnapshot[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [activeStep, setActiveStep] = useState<WizardStepId>('inventory');
  const [showComparison, setShowComparison] = useState(false);
  const [showLegalNotice, setShowLegalNotice] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settingsTab, setSettingsTab] = useState<SettingsTab>('prices');
  const [statusBanner, setStatusBanner] = useState<string | null>(null);
  const [shareCopied, setShareCopied] = useState(false);

  useEffect(() => {
    const urlConfig = extractConfigFromUrl(window.location.href);
    const storedConfig = loadConfigFromStorage();
    const storedSnapshots = loadSnapshotsFromStorage();

    if (urlConfig) {
      setConfig(urlConfig);
      setActiveStep('result');
      setStatusBanner('Geteilte Konfiguration geladen.');
    } else if (storedConfig) {
      setConfig(storedConfig);
    }

    if (storedSnapshots.length > 0) {
      setSnapshots(storedSnapshots.slice(0, MAX_COMPARISON_SNAPSHOTS));
    }

    setHydrated(true);

    const handleHashChange = (): void => {
      const nextUrlConfig = extractConfigFromUrl(window.location.href);
      if (nextUrlConfig) {
        setConfig(nextUrlConfig);
        setActiveStep('result');
        setStatusBanner('Geteilte Konfiguration geladen.');
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    if (!hydrated) {
      return;
    }
    saveConfigToStorage(config);
  }, [config, hydrated]);

  useEffect(() => {
    if (!hydrated) {
      return;
    }
    saveSnapshotsToStorage(snapshots.slice(0, MAX_COMPARISON_SNAPSHOTS));
  }, [snapshots, hydrated]);

  useEffect(() => {
    if (!statusBanner) {
      return;
    }
    const timer = window.setTimeout(() => {
      setStatusBanner(null);
    }, 3500);
    return () => window.clearTimeout(timer);
  }, [statusBanner]);

  const result = useMemo(() => calculateDmePlan(config), [config]);
  const activePreset = useMemo(() => detectActivePreset(config), [config]);

  const presetOptions = useMemo<readonly PresetBarOption<PresetId>[]>(
    () =>
      PRESET_DEFINITIONS.map((preset) => {
        if (!preset.requiresTargetMembers) {
          return {
            id: preset.id,
            label: preset.label,
            description: preset.description,
          };
        }
        const hasTarget = config.targetMembers > 0;
        return {
          id: preset.id,
          label: hasTarget
            ? `Vollausstattung (${formatInteger(config.targetMembers)})`
            : 'Vollausstattung (Zielzahl)',
          description: hasTarget
            ? preset.description
            : 'Erst unter Schritt 2 „Ziel-Ausstattung“ eine Zielzahl festlegen',
          disabled: !hasTarget,
        };
      }),
    [config.targetMembers],
  );

  const currentStepIndex = WIZARD_STEPS.findIndex(
    (step) => step.id === activeStep,
  );
  const currentStep = WIZARD_STEPS[currentStepIndex] ?? WIZARD_STEPS[0];
  const previousStep =
    currentStepIndex > 0 ? WIZARD_STEPS[currentStepIndex - 1] : undefined;
  const nextStep =
    currentStepIndex >= 0 && currentStepIndex < WIZARD_STEPS.length - 1
      ? WIZARD_STEPS[currentStepIndex + 1]
      : undefined;

  const openSettings = (tab: SettingsTab = 'prices'): void => {
    setSettingsTab(tab);
    setSettingsOpen(true);
  };

  const navigateStep = (stepId: WizardStepId): void => {
    setActiveStep(stepId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleApplyPreset = (presetId: PresetId): void => {
    const presetDef = PRESET_DEFINITIONS.find(
      (preset) => preset.id === presetId,
    );
    if (presetDef?.requiresTargetMembers && config.targetMembers <= 0) {
      return;
    }
    setConfig((prev) => applyPresetToConfig(prev, presetId));
    const label = presetDef?.label ?? presetId;
    setStatusBanner(`Vorlage „${label}“ aktiv.`);
  };

  const handleReset = (): void => {
    setConfig(initialConfig);
    if (window.location.hash.includes('cfg=')) {
      window.history.replaceState(
        null,
        '',
        `${window.location.pathname}${window.location.search}`,
      );
    }
    setSettingsOpen(false);
    setStatusBanner('Auf Standardwerte zurückgesetzt.');
  };

  const handleShareLink = async (): Promise<void> => {
    const shareUrl = createShareUrl(config, window.location.href);
    window.history.replaceState(null, '', shareUrl);

    try {
      await navigator.clipboard.writeText(shareUrl);
      setShareCopied(true);
      setStatusBanner('Link in die Zwischenablage kopiert.');
      window.setTimeout(() => setShareCopied(false), 2500);
    } catch {
      setStatusBanner('Link in der Adresszeile aktualisiert.');
    }
  };

  const handleExportCsv = (): void => {
    const csv = generateBillOfMaterialsCsv(config, result);
    const dateSlug = new Date().toISOString().slice(0, 10);
    triggerCsvDownload(csv, `dme-aes-plus-kalkulation-${dateSlug}.csv`);
    setStatusBanner('CSV-Stückliste exportiert.');
  };

  const handlePrint = (): void => {
    window.print();
  };

  const handleSaveSnapshot = (name: string): void => {
    const nextSnapshot: ScenarioSnapshot = {
      id: `snap-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name,
      createdAt: new Date().toISOString(),
      config,
    };
    setSnapshots((prev) => [
      ...prev.slice(0, MAX_COMPARISON_SNAPSHOTS - 1),
      nextSnapshot,
    ]);
    setStatusBanner(`Snapshot „${name}“ gespeichert.`);
  };

  const handleDeleteSnapshot = (id: string): void => {
    setSnapshots((prev) => prev.filter((item) => item.id !== id));
  };

  const handleLoadSnapshot = (snapshot: ScenarioSnapshot): void => {
    setConfig(snapshot.config);
    setStatusBanner(`Szenario „${snapshot.name}“ geladen.`);
  };

  const handlePopulateStandardPresets = (): void => {
    const selectedPresetIds: readonly PresetId[] =
      config.targetMembers > 0
        ? ['minimal', 'replace-inventory', 'full-target']
        : ['minimal', 'squad-only', 'replace-inventory'];

    const generated: readonly ScenarioSnapshot[] = selectedPresetIds.map(
      (presetId, index) => {
        const preset = PRESET_DEFINITIONS.find((item) => item.id === presetId);
        const name =
          presetId === 'full-target' && config.targetMembers > 0
            ? `Vollausstattung (${formatInteger(config.targetMembers)})`
            : (preset?.shortLabel ?? presetId);
        return {
          id: `preset-snap-${presetId}-${index}`,
          name,
          createdAt: new Date().toISOString(),
          config: applyPresetToConfig(config, presetId),
        };
      },
    );
    setSnapshots(generated.slice(0, MAX_COMPARISON_SNAPSHOTS));
    setStatusBanner('3 Standard-Presets geladen.');
  };

  const hasCustomSettingsBadge = config.discountPercent > 0;

  return (
    <PlannerTemplate
      header={
        <PlannerHeader
          displayMode={config.priceDisplayMode}
          hasCustomSettingsBadge={hasCustomSettingsBadge}
          shareCopied={shareCopied}
          onDisplayModeChange={(mode) =>
            setConfig((prev) => ({ ...prev, priceDisplayMode: mode }))
          }
          onOpenSettings={() => openSettings('prices')}
          onShareLink={handleShareLink}
        />
      }
      stepper={
        <WizardStepper
          steps={WIZARD_STEPS}
          activeStepId={activeStep}
          onSelectStep={navigateStep}
        />
      }
      banner={
        statusBanner ? (
          <StatusBanner
            message={statusBanner}
            onDismiss={() => setStatusBanner(null)}
          />
        ) : undefined
      }
      stepHeader={
        currentStep ? (
          <StepHeader
            heading={currentStep.heading}
            description={currentStep.description}
            actions={
              activeStep === 'result' ? (
                <>
                  <Button
                    variant="secondary"
                    size="sm"
                    className="flex-1 justify-center sm:flex-none"
                    onClick={handleExportCsv}
                  >
                    <Download className="h-3.5 w-3.5 text-slate-500" />
                    <span>CSV</span>
                  </Button>
                  <Button
                    variant="primary"
                    size="md"
                    className="flex-1 justify-center sm:flex-none"
                    onClick={handlePrint}
                  >
                    <Printer className="h-3.5 w-3.5" />
                    <span>Drucken / PDF</span>
                  </Button>
                </>
              ) : undefined
            }
          />
        ) : undefined
      }
      footer={
        <PlannerFooter
          result={result}
          displayMode={config.priceDisplayMode}
          hasPreviousStep={previousStep !== undefined}
          hasNextStep={nextStep !== undefined}
          onJumpToResult={() => navigateStep('result')}
          onPreviousStep={() => {
            if (previousStep) {
              navigateStep(previousStep.id);
            }
          }}
          onNextStep={() => {
            if (nextStep) {
              navigateStep(nextStep.id);
            }
          }}
          onPrint={handlePrint}
        />
      }
      modal={
        <SettingsModal
          isOpen={settingsOpen}
          initialTab={settingsTab}
          config={config}
          result={result}
          onReset={handleReset}
          onClose={() => setSettingsOpen(false)}
          pricesContent={
            <>
              <LicensePriceSection config={config} onChange={setConfig} />
              <TargetModelsSection
                config={config}
                onChange={setConfig}
                embedded
              />
            </>
          }
          discountContent={
            <DiscountTaxSettingsSection
              config={config}
              result={result}
              onChange={setConfig}
            />
          }
        />
      }
      printContent={
        <PrintReport
          config={config}
          result={result}
          snapshots={snapshots}
          showComparison={showComparison}
          showLegalNotice={showLegalNotice}
        />
      }
    >
      {activeStep === 'inventory' && (
        <div className="space-y-4">
          <PresetBar
            presets={presetOptions}
            activePreset={activePreset}
            onApplyPreset={handleApplyPreset}
          />
          <InventorySection
            config={config}
            result={result}
            onChange={setConfig}
          />
        </div>
      )}

      {activeStep === 'goal' && (
        <div className="space-y-4">
          <DemandSection
            config={config}
            result={result}
            onChange={setConfig}
          />
          <AdditionalCostsSection config={config} onChange={setConfig} />
        </div>
      )}

      {activeStep === 'result' && (
        <div className="space-y-5">
          <KpiCards result={result} displayMode={config.priceDisplayMode} />
          <CostBreakdownSection
            result={result}
            displayMode={config.priceDisplayMode}
          />

          <Card
            noPrint
            className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-6 sm:px-6"
          >
            <Checkbox
              checked={showComparison}
              onChange={(event) => setShowComparison(event.target.checked)}
              label="Variantenvergleich einblenden (max. 3)"
            />
            <Checkbox
              checked={showLegalNotice}
              onChange={(event) => setShowLegalNotice(event.target.checked)}
              label="Rechtlichen Hinweis zu AES+ einblenden"
            />
          </Card>

          {showLegalNotice && <AesLegalNotice variant="screen" />}

          {showComparison && (
            <ScenarioComparisonSection
              snapshots={snapshots}
              displayMode={config.priceDisplayMode}
              onSaveSnapshot={handleSaveSnapshot}
              onDeleteSnapshot={handleDeleteSnapshot}
              onLoadSnapshot={handleLoadSnapshot}
              onPopulateStandardPresets={handlePopulateStandardPresets}
            />
          )}
        </div>
      )}
    </PlannerTemplate>
  );
}
