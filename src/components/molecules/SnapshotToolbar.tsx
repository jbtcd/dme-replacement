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
    <div className="no-print flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-4">
      <div className="flex flex-wrap items-center gap-2">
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
          className="w-48"
        />
        <Button
          variant="primary"
          size="md"
          onClick={handleSave}
          disabled={isAtLimit}
        >
          <BookmarkPlus className="h-3.5 w-3.5" />
          <span>
            Speichern ({count}/{maxCount})
          </span>
        </Button>
      </div>

      <Button variant="secondary" size="sm" onClick={onPopulatePresets}>
        <Sparkles className="h-3.5 w-3.5 text-red-600" />
        <span>Alle 4 Presets laden</span>
      </Button>
    </div>
  );
}
