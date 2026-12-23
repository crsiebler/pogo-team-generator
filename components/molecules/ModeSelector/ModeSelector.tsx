'use client';

import type { ReactElement } from 'react';
import clsx from 'clsx';
import type { TournamentMode } from '@/lib/types';

interface ModeSelectorProps {
  mode: TournamentMode;
  requiredMode?: TournamentMode;
  onModeChange: (mode: TournamentMode) => void;
}

/** Shows both team modes and disables the one a restricted format excludes. */
export function ModeSelector({
  mode,
  requiredMode,
  onModeChange,
}: ModeSelectorProps): ReactElement {
  const selectedMode = requiredMode ?? mode;

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
      <button
        type="button"
        aria-pressed={selectedMode === 'PlayPokemon'}
        disabled={requiredMode === 'GBL'}
        onClick={requiredMode ? undefined : () => onModeChange('PlayPokemon')}
        className={clsx(
          'focus-visible:outline-ring rounded-xl border-2 p-4 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
          selectedMode === 'PlayPokemon'
            ? 'border-foreground bg-accent text-accent-foreground'
            : 'border-muted-foreground bg-card text-card-foreground enabled:hover:border-foreground',
        )}
      >
        <div className="mb-1 text-base font-bold sm:text-lg">
          {selectedMode === 'PlayPokemon' && <span aria-hidden="true">✓ </span>}
          Play! Pokémon
        </div>
        <div className="text-muted-foreground text-xs sm:text-sm">
          6 Pokémon, Open Sheets
        </div>
      </button>
      <button
        type="button"
        aria-pressed={selectedMode === 'GBL'}
        disabled={requiredMode === 'PlayPokemon'}
        onClick={requiredMode ? undefined : () => onModeChange('GBL')}
        className={clsx(
          'focus-visible:outline-ring rounded-xl border-2 p-4 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
          selectedMode === 'GBL'
            ? 'border-foreground bg-accent text-accent-foreground'
            : 'border-muted-foreground bg-card text-card-foreground enabled:hover:border-foreground',
        )}
      >
        <div className="mb-1 text-base font-bold sm:text-lg">
          {selectedMode === 'GBL' && <span aria-hidden="true">✓ </span>}GO
          Battle League
        </div>
        <div className="text-muted-foreground text-xs sm:text-sm">
          3 Pokémon, Blind
        </div>
      </button>
    </div>
  );
}
