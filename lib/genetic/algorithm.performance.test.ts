import { describe, expect, it, vi } from 'vitest';
import { generateTeam } from './algorithm';
import { createLineupAwareFitnessContext } from './fitness';
import {
  getAssignedMovesetVariantId,
  getRecommendedMovesetForPokemon,
} from './moveset';
import { dominates } from './paretoSelection';
import { getPokemonBySpeciesId } from '@/lib/data/pokemon';
import { getOverallRankings, getRankedPokemonNames } from '@/lib/data/rankings';
import { ensureSimulationDataAvailable } from '@/lib/data/simulations';
import type { Chromosome } from '@/lib/types';

function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0;

  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

describe('generateTeam performance safeguards', () => {
  it('collects distinct scored GBL alternatives without changing the winner', async () => {
    const random = vi.spyOn(Math, 'random');
    const alternatives: Chromosome[] = [];
    const options = {
      mode: 'GBL' as const,
      formatId: 'great-league' as const,
      // Exercise finalist collection at the population size used to build the offline pools.
      populationSize: 150,
      generations: 2,
    };
    try {
      random.mockImplementation(createSeededRandom(20));
      const baseline = await generateTeam(options);
      random.mockImplementation(createSeededRandom(20));
      const measured = await generateTeam(options, {
        collectFinalists: (teams) => alternatives.push(...teams),
      });
      expect(measured.team).toEqual(baseline.team);
      expect(alternatives.length).toBeGreaterThan(1);
      expect(
        new Set(alternatives.map(({ team }) => [...team].sort().join('|')))
          .size,
      ).toBe(alternatives.length);
      for (const candidate of alternatives) {
        expect(candidate.team).toHaveLength(3);
        expect(candidate.movesetAssignment).toBeDefined();
        expect(candidate.recommendedLineups).toHaveLength(1);
        expect(candidate.scoreBreakdown?.score).toBe(candidate.fitness);
      }
    } finally {
      random.mockRestore();
    }
  }, 70_000);
  it('exposes fully evaluated offline alternatives without changing the winner', async () => {
    const random = vi.spyOn(Math, 'random');
    const alternatives: Chromosome[] = [];
    const options = {
      mode: 'PlayPokemon' as const,
      formatId: 'great-league' as const,
      populationSize: 3,
      generations: 1,
    };
    try {
      random.mockImplementation(createSeededRandom(20));
      const baseline = await generateTeam(options);
      random.mockImplementation(createSeededRandom(20));
      const measured = await generateTeam(options, {
        collectFinalists: (teams) => alternatives.push(...teams),
      });
      expect(measured.team).toEqual(baseline.team);
      expect(measured.fitness).toBe(baseline.fitness);
      expect(measured.tournamentSelection).toEqual(
        baseline.tournamentSelection,
      );
      expect(alternatives.length).toBeGreaterThan(0);
      expect(alternatives[0].team).toEqual(baseline.team);
      expect(
        new Set(alternatives.map(({ team }) => [...team].sort().join('|')))
          .size,
      ).toBe(alternatives.length);
      for (const team of alternatives) {
        expect(team.tournamentSelection?.stage).toBe('selection');
        expect(team.movesetAssignment).toBeDefined();
        expect(team.scoreBreakdown?.score).toBe(team.fitness);
        expect(team.recommendedLineups?.length).toBeGreaterThan(0);
        for (const other of alternatives) {
          if (other !== team)
            expect(
              dominates(
                other.tournamentSelection!.objectives,
                team.tournamentSelection!.objectives,
              ),
            ).toBe(false);
        }
      }
    } finally {
      random.mockRestore();
    }
  }, 70_000);
  it('reports opt-in phases without changing seeded generation', async () => {
    const random = vi.spyOn(Math, 'random');
    const phases: string[] = [];
    const options = {
      mode: 'PlayPokemon' as const,
      formatId: 'great-league' as const,
      populationSize: 2,
      generations: 1,
    };
    try {
      random.mockImplementation(createSeededRandom(20));
      const baseline = await generateTeam(options);
      random.mockImplementation(createSeededRandom(20));
      const measured = await generateTeam(options, {}, (phase, elapsedMs) => {
        phases.push(phase);
        expect(elapsedMs).toBeGreaterThanOrEqual(0);
      });
      expect(phases).toEqual([
        'data',
        'setup',
        'search',
        'finalists',
        'diagnostics',
      ]);
      expect(measured.team).toEqual(baseline.team);
      expect(measured.fitness).toBe(baseline.fitness);
    } finally {
      random.mockRestore();
    }
  }, 70_000);
  it('caches fixed-assignment scenario evidence while separating stages and formats', () => {
    ensureSimulationDataAvailable('great-league');
    const roster = [
      'clodsire',
      'lanturn',
      'azumarill',
      'umbreon',
      'altaria',
      'skarmory',
    ];
    const context = createLineupAwareFitnessContext('great-league');
    const first = context.evaluateTournament(roster);
    expect(context.evaluateTournament([...roster].reverse())).toBe(first);
    expect(context.cacheStats.tournament).toEqual({
      hits: 1,
      misses: 1,
      size: 1,
    });
    const selection = context.evaluateTournament(
      roster,
      undefined,
      'selection',
    );
    expect(selection.selection.stage).toBe('selection');
    expect(context.cacheStats.tournament.misses).toBe(2);
    const second = createLineupAwareFitnessContext('great-league');
    expect(second.cacheStats.tournament.size).toBe(0);
  });
  it('generates with an unsupported explicit anchor and manifest-backed teammates', async () => {
    const result = await generateTeam({
      mode: 'GBL',
      formatId: 'great-league',
      anchorPokemon: ['gyarados'],
      simulateMovesetVariants: true,
      populationSize: 2,
      generations: 1,
    });
    const assignment = result.movesetAssignment;
    const gyarados = getPokemonBySpeciesId('gyarados');

    expect(getRankedPokemonNames('great-league').has('Gyarados')).toBe(true);
    expect(
      getOverallRankings('great-league').findIndex(
        ({ Pokemon }) => Pokemon === 'Gyarados',
      ),
    ).toBeGreaterThanOrEqual(150);
    expect(gyarados).toBeDefined();
    expect(result.team[0]).toBe('gyarados');
    expect(assignment).toBeDefined();
    expect(assignment?.authorityBySpeciesId.gyarados.source).toBe(
      'ranked-default-fallback',
    );
    expect(
      Object.entries(assignment?.authorityBySpeciesId ?? {}).some(
        ([speciesId, authority]) =>
          speciesId !== 'gyarados' && authority.source === 'manifest',
      ),
    ).toBe(true);
    expect(getAssignedMovesetVariantId(assignment, 'gyarados')).toBeUndefined();
    expect(assignment?.variantsBySpeciesId.gyarados).toMatchObject({
      ...getRecommendedMovesetForPokemon(gyarados!, 'great-league'),
      isDefault: true,
    });
    expect(
      result.team
        .slice(1)
        .some(
          (speciesId) =>
            getAssignedMovesetVariantId(assignment, speciesId) !== undefined,
        ),
    ).toBe(true);
  }, 70_000);

  it('completes a representative PlayPokemon generation under one minute', async () => {
    const startedAt = performance.now();

    const result = await generateTeam({
      mode: 'PlayPokemon',
      formatId: 'great-league',
      populationSize: 2,
      generations: 1,
    });
    const elapsedMs = performance.now() - startedAt;

    expect(result.team).toHaveLength(6);
    expect(result.fitness).toBeGreaterThan(0);
    expect(result.tournamentSelection?.status).toBe('complete');
    expect(result.scoreBreakdown?.scoreBasis).toBe('tournament-typical');
    expect(
      result.tournamentSearchStats?.retainedCacheEntries,
    ).toBeLessThanOrEqual(256);
    expect(
      new Set(
        result.recommendedLineups?.map(({ lineup }) =>
          [lineup.lead, lineup.switch, lineup.closer].sort().join('|'),
        ),
      ).size,
    ).toBe(5);
    expect(result.scoreBreakdown?.score).toBe(result.fitness);
    expect(result.finalistRerankingStats).toBeDefined();
    const stats = result.finalistRerankingStats!;
    expect(stats.assignmentEvaluationCount).toBeLessThanOrEqual(
      stats.finalistCount * 729,
    );
    expect(stats.fullScoreCount).toBeLessThanOrEqual(stats.finalistCount * 12);
    expect(stats.lineupCache.misses).toBe(stats.fullScoreCount * 120);
    expect(stats.lineupCache.size).toBe(stats.lineupCache.misses);
    expect(stats.lineupCache.hits).toBe(120);
    expect(elapsedMs).toBeLessThan(60_000);
  }, 70_000);

  it('retains identical finalist ordering for a fixed random seed', async () => {
    const random = vi.spyOn(Math, 'random');
    const options = {
      mode: 'PlayPokemon' as const,
      formatId: 'great-league' as const,
      populationSize: 3,
      generations: 2,
    };

    try {
      random.mockImplementation(createSeededRandom(20));
      const first = await generateTeam(options);
      random.mockImplementation(createSeededRandom(20));
      const second = await generateTeam(options);

      expect(first.defaultScoredFinalists?.length).toBeGreaterThan(0);
      expect(first.defaultScoredFinalists?.length).toBeLessThanOrEqual(100);
      expect(
        second.defaultScoredFinalists?.map(({ team, fitness }) => ({
          team,
          fitness,
        })),
      ).toEqual(
        first.defaultScoredFinalists?.map(({ team, fitness }) => ({
          team,
          fitness,
        })),
      );
      expect(second.team).toEqual(first.team);
      expect(second.movesetAssignment?.fingerprint).toBe(
        first.movesetAssignment?.fingerprint,
      );
      expect(second.fitness).toBe(first.fitness);
      expect(second.finalistRerankingStats).toEqual(
        first.finalistRerankingStats,
      );
    } finally {
      random.mockRestore();
    }
  }, 70_000);
});
