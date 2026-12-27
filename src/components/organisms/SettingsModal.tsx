'use client';

import { Euro, Percent, Receipt, Settings2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/atoms/Button';
import { ModalDialog } from '@/components/molecules/ModalDialog';
import { TabBar } from '@/components/molecules/TabBar';
import type { TabBarItem } from '@/components/molecules/TabBar.types';
import { formatCurrency } from '@/lib/format';
import type { SettingsModalProps, SettingsTab } from './SettingsModal.types';

export function SettingsModal({
  isOpen,
  initialTab = 'prices',
  config,
  result,
  pricesContent,
  discountContent,
  additionalContent,
  onReset,
  onClose,
}: SettingsModalProps) {
  const [activeTab, setActiveTab] = useState<SettingsTab>(initialTab);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
    }
  }, [isOpen, initialTab]);

  const tabs: readonly TabBarItem<SettingsTab>[] = [
    {
      id: 'prices',
      label: 'Melder- & Upgrade-Kosten',
      icon: <Euro className="h-3.5 w-3.5" />,
    },
    {
      id: 'discount',
      label: 'Rabatt & Steuern',
      icon: <Percent className="h-3.5 w-3.5" />,
      badge:
        config.discountPercent > 0 ? `−${config.discountPercent}%` : undefined,
      badgeVariant: 'emeraldStrong',
    },
    {
      id: 'additional',
      label: 'Nebenkosten',
      icon: <Receipt className="h-3.5 w-3.5" />,
      badge:
        config.additionalCosts.length > 0
          ? String(config.additionalCosts.length)
          : undefined,
      badgeVariant: 'neutralCount',
    },
  ];

  return (
    <ModalDialog
      isOpen={isOpen}
      titleId="settings-modal-title"
      title="Preise & Einstellungen"
      subtitle="Melderkosten, AES+ Upgrade-Lizenz, Rabatt, MwSt. & Nebenkosten"
      icon={<Settings2 className="h-4 w-4" />}
      closeAriaLabel="Einstellungen schließen"
      onClose={onClose}
      subHeader={
        <TabBar tabs={tabs} activeTab={activeTab} onTabChange={setActiveTab} />
      }
      footer={
        <>
          <Button variant="textDanger" onClick={onReset}>
            Auf Standardwerte zurücksetzen
          </Button>

          <div className="flex items-center gap-4">
            <span className="hidden text-xs text-slate-500 tabular-nums sm:inline">
              Gesamt:{' '}
              <strong className="font-semibold text-slate-900">
                {formatCurrency(
                  config.priceDisplayMode === 'gross'
                    ? result.costs.totalGross
                    : result.costs.totalNet,
                )}
              </strong>{' '}
              ({config.priceDisplayMode === 'gross' ? 'Brutto' : 'Netto'})
            </span>
            <Button
              variant="primary"
              className="px-4 py-2"
              onClick={onClose}
            >
              Fertig
            </Button>
          </div>
        </>
      }
    >
      {activeTab === 'prices' && pricesContent}
      {activeTab === 'discount' && discountContent}
      {activeTab === 'additional' && additionalContent}
    </ModalDialog>
  );
}
