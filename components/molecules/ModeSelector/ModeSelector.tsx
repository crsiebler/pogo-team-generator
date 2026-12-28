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
          'rounded-xl border-2 p-4 transition-all disabled:cursor-not-allowed disabled:opacity-50',
          selectedMode === 'PlayPokemon'
            ? 'border-blue-600 bg-blue-50 text-blue-900 dark:bg-blue-900/20 dark:text-blue-100'
            : 'border-gray-300 bg-white text-gray-700 enabled:hover:border-blue-400 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300 dark:enabled:hover:border-blue-400',
        )}
      >
        <div className="mb-1 text-base font-bold sm:text-lg">
          {selectedMode === 'PlayPokemon' && <span aria-hidden="true">✓ </span>}
          Play! Pokémon
        </div>
        <div className="text-xs opacity-75 sm:text-sm">
          6 Pokémon, Open Sheets
        </div>
      </button>
      <button
        type="button"
        aria-pressed={selectedMode === 'GBL'}
        disabled={requiredMode === 'PlayPokemon'}
        onClick={requiredMode ? undefined : () => onModeChange('GBL')}
        className={clsx(
          'rounded-xl border-2 p-4 transition-all disabled:cursor-not-allowed disabled:opacity-50',
          selectedMode === 'GBL'
            ? 'border-purple-600 bg-purple-50 text-purple-900 dark:bg-purple-900/20 dark:text-purple-100'
            : 'border-gray-300 bg-white text-gray-700 enabled:hover:border-purple-400 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300 dark:enabled:hover:border-purple-400',
        )}
      >
        <div className="mb-1 text-base font-bold sm:text-lg">
          {selectedMode === 'GBL' && <span aria-hidden="true">✓ </span>}
          GO Battle League
        </div>
        <div className="text-xs opacity-75 sm:text-sm">3 Pokémon, Blind</div>
      </button>
    </div>
  );
}
