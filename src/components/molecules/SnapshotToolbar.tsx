'use client';

import { BookmarkPlus, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/atoms/Button';
import { Input } from '@/components/atoms/Input';
import type { SnapshotToolbarProps } from './SnapshotToolbar.types';

export function SnapshotToolbar({
  count,
  maxCount,
  onSave,
  onPopulatePresets,
}: SnapshotToolbarProps) {
  const [snapshotName, setSnapshotName] = useState('');
  const isAtLimit = count >= maxCount;

  const handleSave = (): void => {
    if (isAtLimit) {
      return;
    }
    const label = snapshotName.trim() || `Variante ${count + 1}`;
    onSave(label);
    setSnapshotName('');
  };

  return (
    <div className="no-print flex flex-col gap-2.5 border-b border-slate-100 px-4 py-3.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-3 sm:px-6 sm:py-4">
      <div className="flex items-center gap-2">
        <Input
          type="text"
          density="smallText"
          value={snapshotName}
          onChange={(event) => setSnapshotName(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              handleSave();
            }
          }}
          placeholder="Name (z. B. Variante A)"
          disabled={isAtLimit}
          className="min-w-0 flex-1 sm:w-48 sm:flex-none"
        />
        <Button
          variant="primary"
          size="md"
          className="h-10 shrink-0 sm:h-9"
          onClick={handleSave}
          disabled={isAtLimit}
        >
          <BookmarkPlus className="h-3.5 w-3.5" />
          <span>
            Speichern ({count}/{maxCount})
          </span>
        </Button>
      </div>

      <Button
        variant="secondary"
        size="sm"
        className="w-full justify-center sm:w-auto"
        onClick={onPopulatePresets}
      >
        <Sparkles className="h-3.5 w-3.5 text-red-600" />
        <span>3 Presets laden</span>
      </Button>
    </div>
  );
}
