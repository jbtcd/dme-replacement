'use client';

import { Check, Flame, Settings2, Share2 } from 'lucide-react';
import { Button } from '@/components/atoms/Button';
import { IconBadge } from '@/components/atoms/IconBadge';
import { SegmentedControl } from '@/components/molecules/SegmentedControl';
import type { SegmentedControlOption } from '@/components/molecules/SegmentedControl.types';
import type { PriceDisplayMode } from '@/lib/types';
import type { PlannerHeaderProps } from './PlannerHeader.types';

const DISPLAY_MODE_OPTIONS: readonly SegmentedControlOption<PriceDisplayMode>[] =
  [
    { value: 'gross', label: 'Brutto' },
    { value: 'net', label: 'Netto' },
  ] as const;

export function PlannerHeader({
  displayMode,
  hasCustomSettingsBadge,
  shareCopied,
  onDisplayModeChange,
  onOpenSettings,
  onShareLink,
}: PlannerHeaderProps) {
  return (
    <header className="no-print sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-sm">
      <div className="mx-auto flex max-w-4xl items-center justify-between gap-2 px-3 py-2.5 sm:gap-3 sm:px-6 sm:py-3">
        <div className="flex min-w-0 items-center gap-2 sm:gap-2.5">
          <IconBadge variant="red" size="sm" className="shrink-0">
            <Flame className="h-4 w-4" />
          </IconBadge>
          <span className="truncate text-sm font-bold tracking-tight text-slate-950">
            DME AES+ Planer
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <SegmentedControl
            value={displayMode}
            options={DISPLAY_MODE_OPTIONS}
            variant="compact"
            ariaLabel="Preisanzeige"
            onChange={onDisplayModeChange}
          />

          <Button
            variant="ghost"
            size="xs"
            className="min-h-9 min-w-9 justify-center sm:min-h-0 sm:min-w-0"
            onClick={onOpenSettings}
            aria-label="Preise und Einstellungen öffnen"
            title="Preise & Setup"
          >
            <Settings2 className="h-4 w-4" />
            <span className="hidden sm:inline">Preise &amp; Setup</span>
            {hasCustomSettingsBadge && (
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            )}
          </Button>

          <Button
            variant="ghost"
            size="xs"
            className="min-h-9 min-w-9 justify-center sm:min-h-0 sm:min-w-0"
            onClick={onShareLink}
            aria-label="Konfiguration als Link teilen"
            title="Konfiguration als Link teilen"
          >
            {shareCopied ? (
              <Check className="h-4 w-4 text-emerald-600" />
            ) : (
              <Share2 className="h-4 w-4" />
            )}
            <span className="hidden sm:inline">
              {shareCopied ? 'Kopiert' : 'Teilen'}
            </span>
          </Button>
        </div>
      </div>
    </header>
  );
}
