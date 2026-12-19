'use client';

import { useCallback } from 'react';
import type { ChangeEvent, ReactElement } from 'react';
import clsx from 'clsx';
import { Option, Select } from '@/components/atoms';
import { ModeSelector } from '@/components/molecules';
import { TeamGenerator } from '@/components/organisms';
import {
  getSelectableBattleFormats,
  isBattleFormatId,
  type BattleFormatId,
} from '@/lib/data/battleFormats';
import { getRequiredTournamentMode } from '@/lib/tournamentModes';
import type { TournamentMode } from '@/lib/types';

interface TeamConfigPanelProps {
  anchors?: string[];
  exclusions?: string[];
  pokemonList: string[];
  selectedFormatId: BattleFormatId;
  errorMessage?: string | null;
  onFormatChange: (formatId: BattleFormatId) => void;
  mode: TournamentMode;
  onModeChange: (mode: TournamentMode) => void;
  onAnchorsChange: (anchors: string[]) => void;
  onExclusionsChange: (exclusions: string[]) => void;
  onGenerate: () => void;
  isGenerating: boolean;
}

export function TeamConfigPanel({
  anchors,
  exclusions,
  pokemonList,
  selectedFormatId,
  errorMessage,
  onFormatChange,
  mode,
  onModeChange,
  onAnchorsChange,
  onExclusionsChange,
  onGenerate,
  isGenerating,
}: TeamConfigPanelProps): ReactElement {
  const handleAnchorsChange = useCallback(
    (anchors: string[]) => {
      onAnchorsChange(anchors);
    },
    [onAnchorsChange],
  );

  const handleExclusionsChange = useCallback(
    (exclusions: string[]) => {
      onExclusionsChange(exclusions);
    },
    [onExclusionsChange],
  );

  const handleFormatChange = useCallback(
    (event: ChangeEvent<HTMLSelectElement>) => {
      const { value } = event.target;
      if (!isBattleFormatId(value)) {
        return;
      }

      onFormatChange(value);
    },
    [onFormatChange],
  );

  const showTournamentFormatSelector =
    !getRequiredTournamentMode(selectedFormatId);

  return (
    <div
      className={clsx(
        'rounded-2xl bg-white p-6 shadow-xl sm:p-8',
        'dark:bg-transparent dark:bg-linear-to-br dark:from-gray-800 dark:to-gray-900',
      )}
    >
      <h2
        className={clsx(
          'mb-6 text-xl font-bold sm:text-2xl',
          'text-gray-950 dark:text-gray-100',
        )}
      >
        Team Configuration
      </h2>

      <div className="mb-6 sm:mb-8">
        <Select
          id="battle-format"
          label="Battle Format"
          value={selectedFormatId}
          onChange={handleFormatChange}
        >
          {getSelectableBattleFormats().map((format) => (
            <Option key={format.id} value={format.id}>
              {format.label}
            </Option>
          ))}
        </Select>
      </div>

      {errorMessage ? (
        <div
          role="alert"
          className={clsx(
            'mb-6 rounded-xl border px-4 py-3 text-sm sm:mb-8',
            'border-red-200 bg-red-50 text-red-900',
            'dark:border-red-500/40 dark:bg-red-500/10 dark:text-red-100',
          )}
        >
          {errorMessage}
        </div>
      ) : null}

      {/* Tournament Mode Selection */}
      {getRequiredTournamentMode(selectedFormatId) &&
      selectedFormatId !== 'play-pokemon' ? (
        <p className="mb-6 text-sm font-semibold text-gray-800 sm:mb-8 dark:text-gray-300">
          {getRequiredTournamentMode(selectedFormatId) === 'GBL'
            ? 'Pick 3'
            : 'Show 6 Pick 3'}
        </p>
      ) : null}
      {selectedFormatId === 'play-pokemon' ? (
        <div className="mb-6 text-sm text-gray-800 sm:mb-8 dark:text-gray-300">
          <p className="font-semibold">Show 6 Pick 3 · Open Sheets</p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>Rankings use rules checked November 16, 2026.</li>
            <li>
              Mimikyu is eligible and included in these rankings. Hisuian
              Sliggoo and Hisuian Goodra remain banned.
            </li>
            <li>
              Use at most one Best Buddy CP boost and keep it on the same
              Pokémon throughout the tournament.
            </li>
          </ul>
        </div>
      ) : null}
      {showTournamentFormatSelector ? (
        <div className="mb-6 sm:mb-8">
          <span
            className={clsx(
              'mb-3 block text-sm font-semibold',
              'text-gray-800 dark:text-gray-300',
            )}
          >
            Tournament Format
          </span>
          <ModeSelector mode={mode} onModeChange={onModeChange} />
        </div>
      ) : null}

      {/* Anchor Pokémon Input */}
      <TeamGenerator
        anchors={anchors}
        exclusions={exclusions}
        key={`${mode}:${selectedFormatId}`}
        mode={mode}
        pokemonList={pokemonList}
        selectedFormatId={selectedFormatId}
        onAnchorsChange={handleAnchorsChange}
        onExclusionsChange={handleExclusionsChange}
      />

      {/* Generate Button */}
      <button
        onClick={onGenerate}
        disabled={isGenerating}
        className={clsx(
          'w-full rounded-xl px-6 py-4 text-base font-bold transition-all sm:text-lg',
          isGenerating
            ? 'cursor-not-allowed bg-gray-400 text-gray-200 dark:bg-gray-600 dark:text-gray-400'
            : mode === 'PlayPokemon'
              ? 'bg-blue-600 text-white shadow-lg hover:bg-blue-700 hover:shadow-xl dark:bg-blue-700 dark:hover:bg-blue-800'
              : 'bg-purple-600 text-white shadow-lg hover:bg-purple-700 hover:shadow-xl dark:bg-purple-700 dark:hover:bg-purple-800',
        )}
      >
        {isGenerating ? (
          <span className="flex items-center justify-center gap-3">
            <svg
              className="h-5 w-5 motion-safe:animate-spin"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
                fill="none"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            Generating Team...
          </span>
        ) : (
          'Generate Optimized Team'
        )}
      </button>
    </div>
  );
}
