'use client';

import { useRef, useState, useCallback, useEffect, useMemo } from 'react';
import type { ReactElement } from 'react';
import { z } from 'zod';
import {
  AnalysisPanel,
  ResultsPanel,
  TeamConfigPanel,
} from '@/components/organisms';
import { hasDuplicateBaseSpecies } from '@/features/team/configuration';
import {
  DEFAULT_BATTLE_FORMAT_ID,
  getSelectableBattleFormats,
  type BattleFormatId,
} from '@/lib/data/battleFormats';
import { parseGenerationResponse } from '@/lib/generationResponse';
import { useToast } from '@/lib/hooks/useToast';
import { getRequiredTournamentMode } from '@/lib/tournamentModes';
import type {
  GenerationResponse,
  GenerationAnalysis,
  OptimizerScoreBreakdown,
  RecommendedLineup,
  PokemonWithMoves,
  RosterMovesetAssignment,
  TournamentMode,
} from '@/lib/types';

interface TeamManagerProps {
  pokemonList?: string[];
}

interface GeneratedTeamResult {
  team: string[];
  formatId: BattleFormatId;
  mode: TournamentMode;
  movesetAssignment: RosterMovesetAssignment;
  pokemon: PokemonWithMoves[];
  recommendedLineups?: RecommendedLineup[];
  scoreBreakdown?: OptimizerScoreBreakdown;
}

const eligibility = z.object({ pokemon: z.array(z.string().min(1)) });

export function TeamManager({
  pokemonList = [],
}: TeamManagerProps): ReactElement {
  const { showToast } = useToast();
  const [result, setResult] = useState<
    | (GeneratedTeamResult & {
        fitness: number | null;
        analysis: GenerationAnalysis;
      })
    | null
  >(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isLoadingPokemonList, setIsLoadingPokemonList] = useState(false);
  const [currentMode, setCurrentMode] = useState<TournamentMode>('PlayPokemon');
  const [currentFormatId, setCurrentFormatId] = useState<BattleFormatId>(
    () => getSelectableBattleFormats()[0]?.id ?? DEFAULT_BATTLE_FORMAT_ID,
  );
  const [eligiblePokemonList, setEligiblePokemonList] =
    useState<string[]>(pokemonList);
  const [anchorPokemon, setAnchorPokemon] = useState<string[]>([]);
  const [excludedPokemon, setExcludedPokemon] = useState<string[]>([]);
  const [generationError, setGenerationError] = useState<string | null>(null);

  const epoch = useRef(0);
  const invalidate = useCallback(() => {
    epoch.current++;
    setIsGenerating(false);
    setResult(null);
    setGenerationError(null);
  }, []);
  useEffect(
    () => () => {
      epoch.current++;
    },
    [],
  );
  const eligiblePokemonSet = useMemo(() => {
    return new Set(eligiblePokemonList);
  }, [eligiblePokemonList]);

  useEffect(() => {
    const abortController = new AbortController();

    async function loadEligiblePokemonList(): Promise<void> {
      setIsLoadingPokemonList(true);

      try {
        const response = await fetch(
          `/api/pokemon-list?formatId=${currentFormatId}`,
          {
            signal: abortController.signal,
          },
        );

        if (!response.ok) {
          const errorData = (await response.json().catch(() => null)) as {
            error?: string;
          } | null;
          throw new Error(
            errorData?.error ?? 'Failed to load eligible Pokémon list.',
          );
        }

        const data = eligibility.safeParse(await response.json());
        if (abortController.signal.aborted) return;
        if (!data.success)
          throw new Error('Failed to load eligible Pokémon list.');
        const nextEligiblePokemonList = data.data.pokemon;
        setEligiblePokemonList(nextEligiblePokemonList);

        setAnchorPokemon((previousAnchors) =>
          previousAnchors.filter((name) =>
            nextEligiblePokemonList.includes(name),
          ),
        );
        setExcludedPokemon((previousExclusions) =>
          previousExclusions.filter((name) =>
            nextEligiblePokemonList.includes(name),
          ),
        );
      } catch (error) {
        if (abortController.signal.aborted) {
          return;
        }

        setEligiblePokemonList([]);

        const message =
          error instanceof Error
            ? error.message
            : 'Failed to load eligible Pokémon list.';
        showToast(message, 'error');
      } finally {
        if (!abortController.signal.aborted) {
          setIsLoadingPokemonList(false);
        }
      }
    }

    void loadEligiblePokemonList();

    return () => {
      abortController.abort();
    };
  }, [currentFormatId, showToast]);

  const handleModeChange = useCallback(
    (mode: TournamentMode) => {
      const nextMode = getRequiredTournamentMode(currentFormatId) ?? mode;
      if (nextMode === currentMode) return;
      invalidate();
      setCurrentMode(nextMode);
      setAnchorPokemon([]);
      setExcludedPokemon([]);
      setGenerationError(null);
    },
    [currentFormatId, currentMode, invalidate],
  );

  const handleFormatChange = useCallback(
    (formatId: BattleFormatId) => {
      invalidate();
      setEligiblePokemonList([]);
      setCurrentFormatId(formatId);
      setCurrentMode((mode) => getRequiredTournamentMode(formatId) ?? mode);
      setAnchorPokemon([]);
      setExcludedPokemon([]);
      setGenerationError(null);
    },
    [invalidate],
  );

  const handleAnchorsChange = useCallback(
    (anchors: string[]) => {
      invalidate();
      setAnchorPokemon(anchors);
    },
    [invalidate],
  );

  const handleExclusionsChange = useCallback(
    (exclusions: string[]) => {
      invalidate();
      setExcludedPokemon(exclusions);
    },
    [invalidate],
  );

  const handleGenerate = async () => {
    if (isLoadingPokemonList) {
      showToast('Please wait for eligible Pokémon to finish loading.', 'error');
      return;
    }

    setIsGenerating(true);
    const request = ++epoch.current;
    setResult(null);
    setGenerationError(null);

    try {
      const selectedAnchors = anchorPokemon.filter(Boolean);

      if (hasDuplicateBaseSpecies(selectedAnchors)) {
        throw new Error(
          'Team cannot be generated due to multiple identical species.',
        );
      }

      const ineligibleAnchor = selectedAnchors.find(
        (name) => !eligiblePokemonSet.has(name),
      );

      if (ineligibleAnchor) {
        throw new Error(
          `Selected anchor is not eligible for ${currentFormatId}: ${ineligibleAnchor}`,
        );
      }

      const ineligibleExcludedPokemon = excludedPokemon.find(
        (name) => !eligiblePokemonSet.has(name),
      );

      if (ineligibleExcludedPokemon) {
        throw new Error(
          `Excluded Pokémon is not eligible for ${currentFormatId}: ${ineligibleExcludedPokemon}`,
        );
      }

      const response = await fetch('/api/generate-team', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          formatId: currentFormatId,
          mode: currentMode,
          anchorPokemon: selectedAnchors,
          excludedPokemon: excludedPokemon,
        }),
      });

      if (!response.ok) {
        const errorData = (await response.json().catch(() => null)) as {
          error?: string;
        } | null;

        throw new Error(errorData?.error ?? 'Failed to generate team');
      }

      const data: GenerationResponse = parseGenerationResponse(
        await response.json(),
        currentFormatId,
        currentMode,
      );
      if (request !== epoch.current) return;
      setResult({
        fitness: data.fitness ?? null,
        analysis: data.analysis,
        team: data.team,
        formatId: currentFormatId,
        mode: data.analysis.mode,
        movesetAssignment: data.movesetAssignment,
        pokemon: data.pokemon,
        recommendedLineups: data.recommendedLineups,
        scoreBreakdown: data.scoreBreakdown,
      });

      setGenerationError(null);
    } catch (error) {
      if (request !== epoch.current) return;
      const message =
        error instanceof Error
          ? error.message
          : 'Failed to generate team. Please try again.';
      setGenerationError(message);
      showToast(message, 'error');
    } finally {
      if (request === epoch.current) setIsGenerating(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 [overflow-wrap:anywhere] tabular-nums sm:gap-8 lg:grid-cols-2 xl:grid-cols-3">
      <TeamConfigPanel
        anchors={anchorPokemon}
        exclusions={excludedPokemon}
        pokemonList={eligiblePokemonList}
        selectedFormatId={currentFormatId}
        errorMessage={generationError}
        onFormatChange={handleFormatChange}
        mode={currentMode}
        onModeChange={handleModeChange}
        onAnchorsChange={handleAnchorsChange}
        onExclusionsChange={handleExclusionsChange}
        onGenerate={handleGenerate}
        isGenerating={isGenerating}
      />
      <ResultsPanel generatedTeam={result} isGenerating={isGenerating} />
      <AnalysisPanel
        generatedTeam={result}
        isGenerating={isGenerating}
        fitness={result?.fitness ?? null}
        analysis={result?.analysis ?? null}
      />
    </div>
  );
}
