'use client';

import { useState } from 'react';
import clsx from 'clsx';
import { AutocompleteInput, PokemonTag } from '@/components/molecules';
import { hasDuplicateBaseSpecies } from '@/features/team/configuration';
import type { BattleFormatId } from '@/lib/data/battleFormats';
import { useToast } from '@/lib/hooks/useToast';
import { TournamentMode } from '@/lib/types';

interface TeamGeneratorProps {
  mode: TournamentMode;
  anchors?: string[];
  exclusions?: string[];
  pokemonList: string[];
  selectedFormatId: BattleFormatId;
  onAnchorsChange: (anchors: string[]) => void;
  onExclusionsChange: (exclusions: string[]) => void;
}

export function TeamGenerator({
  mode,
  anchors,
  exclusions,
  pokemonList,
  onAnchorsChange,
  onExclusionsChange,
}: TeamGeneratorProps) {
  const { showToast } = useToast();
  const maxAnchors = mode === 'GBL' ? 3 : 6;
  // Standalone consumers can own selection locally. TeamManager supplies both lists.
  const [localAnchors, setLocalAnchors] = useState<string[]>([]);
  const [localExcluded, setLocalExcluded] = useState<string[]>([]);
  const committed = anchors ?? localAnchors;
  const excludedPokemon = exclusions ?? localExcluded;
  const [queries, setQueries] = useState<Record<number, string | undefined>>(
    {},
  );
  const [exclusionInput, setExclusionInput] = useState('');
  const anchorInputs = Array.from(
    { length: maxAnchors },
    (_, i) => queries[i] ?? committed[i] ?? '',
  );
  function handleInputChange(index: number, value: string) {
    const next = Array.from(
      { length: maxAnchors },
      (_, i) => committed[i] ?? '',
    );
    next[index] = pokemonList.includes(value) ? value : '';
    const duplicate =
      hasDuplicateBaseSpecies(next) || excludedPokemon.includes(value);
    if (duplicate) {
      next[index] = '';
      showToast(
        'Invalid anchor: duplicate species or variant is not allowed.',
        'error',
      );
    }
    setQueries((previous) => ({
      ...previous,
      [index]: duplicate || next[index] ? undefined : value,
    }));
    if ((committed[index] ?? '') !== next[index]) {
      if (!anchors) setLocalAnchors(next);
      onAnchorsChange(next);
    }
  }
  function setExcludedPokemon(next: string[]) {
    if (!exclusions) setLocalExcluded(next);
    onExclusionsChange(next);
  }
  function addExclusion(name: string) {
    if (!pokemonList.includes(name)) return;
    if (committed.includes(name) || excludedPokemon.includes(name)) {
      showToast('This Pokémon has already been selected.', 'error');
      return;
    }
    setExcludedPokemon([...excludedPokemon, name]);
    setExclusionInput('');
  }
  const removeExclusion = (pokemon: string) => {
    setExcludedPokemon(excludedPokemon.filter((p) => p !== pokemon));
  };

  return (
    <div className="mb-6 sm:mb-8">
      <h3
        className={clsx(
          'mb-3 block text-sm font-semibold',
          'text-gray-800 dark:text-gray-300',
        )}
      >
        Anchor Pokémon (Optional)
      </h3>
      <p
        className={clsx(
          'mb-4 text-xs sm:text-sm',
          'text-gray-700 dark:text-gray-400',
        )}
      >
        Select up to {maxAnchors} Pokémon you want to use. Team generation will
        build a lineup-aware roster around them.
      </p>

      <div className="space-y-2 sm:space-y-3">
        {anchorInputs.map((input, index) => (
          <div key={index} className="flex items-center gap-2">
            <span
              className={clsx(
                'w-6 text-xs font-medium sm:w-8 sm:text-sm',
                'text-gray-600 dark:text-gray-400',
              )}
            >
              #{index + 1}
            </span>
            <div className="min-w-0 flex-1">
              <AutocompleteInput
                value={input}
                onChange={(value) => handleInputChange(index, value)}
                onSelect={(value) => handleInputChange(index, value)}
                suggestions={pokemonList}
                placeholder={`Pokémon ${index + 1}`}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Exclusion Section */}
      <div className="mt-6 border-t pt-6">
        <h3
          className={clsx(
            'mb-3 block text-sm font-semibold',
            'text-gray-800 dark:text-gray-300',
          )}
        >
          Exclude Pokémon (Optional)
        </h3>
        <p
          className={clsx(
            'mb-4 text-xs sm:text-sm',
            'text-gray-700 dark:text-gray-400',
          )}
        >
          Exclude specific Pokémon from being selected in generated teams.
        </p>

        <div className="mb-4 flex gap-2">
          <div className="min-w-0 flex-1">
            <AutocompleteInput
              value={exclusionInput}
              onChange={setExclusionInput}
              onSelect={addExclusion}
              suggestions={pokemonList.filter(
                (p) =>
                  !excludedPokemon.includes(p) && !anchorInputs.includes(p),
              )}
              placeholder="Type to search Pokémon..."
            />
          </div>

          <button
            onClick={() => addExclusion(exclusionInput)}
            disabled={
              !exclusionInput ||
              excludedPokemon.includes(exclusionInput) ||
              !pokemonList.includes(exclusionInput)
            }
            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:bg-gray-300 disabled:text-gray-500 sm:text-base dark:disabled:bg-gray-600 dark:disabled:text-gray-400"
          >
            Add
          </button>
        </div>

        {/* Excluded Pokémon Tags */}
        {excludedPokemon.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {excludedPokemon.map((pokemon) => (
              <PokemonTag
                key={pokemon}
                pokemon={pokemon}
                onRemove={() => removeExclusion(pokemon)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
