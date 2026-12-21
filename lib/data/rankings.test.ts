import { getBattleFormats } from './battleFormats';
import {
  getMoveAvailability,
  getSoleEligibleChargedMove,
} from './moveAvailability';
import { getPokemonBySpeciesName, speciesNameToChoosableId } from './pokemon';
import {
  getAllRankingsForPokemon,
  getAttackersRankings,
  getChargersRankings,
  getClosersRankings,
  getConsistencyRankings,
  getLeadsRankings,
  getMetaThreats,
  getOptimalMoveset,
  getOverallRankings,
  getRankingScore,
  getRoleBasedThreatSpeciesIds,
  getSwitchesRankings,
} from './rankings';

describe('format-aware rankings loading', () => {
  it('loads independent LAIC GBL rankings without Championship-only Mega eligibility', () => {
    const rankings = getOverallRankings('laic-2027-gbl-cup');
    expect(rankings.length).toBeGreaterThan(150);
    expect(rankings).not.toBe(getOverallRankings('laic-2027-cup'));
    for (const ranking of rankings) {
      const pokemon = getPokemonBySpeciesName(ranking.Pokemon);
      expect(pokemon, ranking.Pokemon).toBeDefined();
      expect(pokemon?.tags ?? []).not.toContain('mega');
      expect(
        pokemon?.types.some((type) =>
          ['fire', 'dark', 'steel', 'fairy'].includes(type),
        ),
      ).toBe(false);
      expect(ranking.CP).toBeLessThanOrEqual(1500);
    }
  });
  it('loads dedicated Play! Pokemon categories with exclusions and legal move overrides', () => {
    for (const loadRankings of [
      getOverallRankings,
      getLeadsRankings,
      getSwitchesRankings,
      getClosersRankings,
      getChargersRankings,
      getAttackersRankings,
      getConsistencyRankings,
    ]) {
      const rankings = loadRankings('play-pokemon');
      expect(rankings.length).toBeGreaterThan(150);
      expect(rankings.every(({ CP }) => CP <= 1500)).toBe(true);
      const names = rankings.map(({ Pokemon }) => Pokemon);
      expect(names).toContain('Mewtwo (Shadow)');
      expect(names).toContain('Tapu Fini');
      expect(names).toContain('Mimikyu');
      for (const name of [
        'Sliggoo (Hisuian)',
        'Goodra (Hisuian)',
        'Minior (Meteor)',
        'Minior (Core)',
        'Cobalion',
        'Ponyta (Shadow)',
        'Rapidash (Shadow)',
        'Kabuto (Shadow)',
        'Kabutops (Shadow)',
      ]) {
        expect(names).not.toContain(name);
      }
      expect(names.some((name) => name.includes('(Mega'))).toBe(false);
      const porygon = rankings.find(({ Pokemon }) => Pokemon === 'Porygon');
      expect(porygon?.['Fast Move']).toBe('Tackle');
      expect(rankings).not.toBe(loadRankings('great-league'));
    }
  });

  it('supports default and explicit Great League lookups', () => {
    const defaultRankings = getOverallRankings();
    const explicitRankings = getOverallRankings('great-league');

    expect(defaultRankings).toBe(explicitRankings);

    const defaultScore = getRankingScore('Azumarill', 'overall');
    const explicitScore = getRankingScore(
      'Azumarill',
      'overall',
      'great-league',
    );

    expect(defaultScore).toBe(explicitScore);

    const defaultThreats = getMetaThreats();
    const explicitThreats = getMetaThreats('great-league');

    expect(defaultThreats).toEqual(explicitThreats);
  });

  it('loads overall rankings for all supported battle formats', () => {
    for (const format of getBattleFormats().filter(
      (format) => !format.unavailableReason,
    )) {
      expect(getOverallRankings(format.id).length).toBeGreaterThan(0);
    }
  });

  it('loads Little Cup categories independently of Great League', () => {
    const littleRankings = getOverallRankings('little-cup');
    expect(littleRankings.map(({ Pokemon }) => Pokemon)).toContain('Bronzor');
    expect(littleRankings.map(({ Pokemon }) => Pokemon)).not.toContain(
      'Azumarill',
    );
    expect(littleRankings).not.toBe(getOverallRankings('great-league'));
    for (const loadRankings of [
      getOverallRankings,
      getLeadsRankings,
      getSwitchesRankings,
      getClosersRankings,
      getChargersRankings,
      getAttackersRankings,
      getConsistencyRankings,
    ]) {
      const rankings = loadRankings('little-cup');
      expect(rankings.length).toBeGreaterThan(0);
      expect(rankings.every(({ CP }) => CP <= 500)).toBe(true);
    }
  });

  it('keeps Great League cache stable after loading other formats', () => {
    const beforeFailure = getOverallRankings();
    getOverallRankings('master-league');

    const afterFailure = getOverallRankings();
    expect(afterFailure).toBe(beforeFailure);
  });

  it('supports all documented ranking categories at runtime', () => {
    expect(getChargersRankings().length).toBeGreaterThan(0);
    expect(getAttackersRankings().length).toBeGreaterThan(0);
    expect(getConsistencyRankings().length).toBeGreaterThan(0);

    expect(getRankingScore('Azumarill', 'chargers')).toBeGreaterThan(0);
    expect(getRankingScore('Azumarill', 'attackers')).toBeGreaterThan(0);
    expect(getRankingScore('Azumarill', 'consistency')).toBeGreaterThan(0);
  });

  it('loads documented category rankings for non-default formats', () => {
    expect(
      getChargersRankings('battle-frontier-copa-diluvio').length,
    ).toBeGreaterThan(0);
  });

  it('exposes all category scores in the aggregate ranking contract', () => {
    type AllRankingScores = ReturnType<typeof getAllRankingsForPokemon>;
    const scoreKeys: Array<keyof AllRankingScores> = [
      'overall',
      'leads',
      'switches',
      'closers',
      'chargers',
      'attackers',
      'consistency',
      'average',
    ];

    expect(scoreKeys).toContain('chargers');
    expect(scoreKeys).toContain('attackers');
    expect(scoreKeys).toContain('consistency');
  });

  it('includes supporting role categories in aggregate rankings', () => {
    const rankings = getAllRankingsForPokemon('Azumarill');

    expect(rankings.overall).toBeGreaterThan(0);
    expect(rankings.leads).toBeGreaterThan(0);
    expect(rankings.switches).toBeGreaterThan(0);
    expect(rankings.closers).toBeGreaterThan(0);
    expect(rankings.chargers).toBeGreaterThan(0);
    expect(rankings.attackers).toBeGreaterThan(0);
    expect(rankings.consistency).toBeGreaterThan(0);
    expect(rankings.average).toBeGreaterThan(0);
  });
});

describe('getRoleBasedThreatSpeciesIds', () => {
  it('builds a deduplicated union of top entries across all roles', () => {
    const topPerRole = 25;
    const actualThreats = getRoleBasedThreatSpeciesIds(topPerRole);

    const expectedThreats = new Set<string>();
    const roleRankings = [
      getOverallRankings(),
      getLeadsRankings(),
      getSwitchesRankings(),
      getClosersRankings(),
    ];

    for (const rankings of roleRankings) {
      for (const entry of rankings.slice(0, topPerRole)) {
        const speciesId = speciesNameToChoosableId(entry.Pokemon);
        if (speciesId) {
          expectedThreats.add(speciesId);
        }
      }
    }

    expect(new Set(actualThreats)).toEqual(expectedThreats);
  });

  it('includes role-specific threats that are outside overall top 100', () => {
    const topPerRole = 100;
    const threats = getRoleBasedThreatSpeciesIds(topPerRole);

    const overallTop = new Set<string>();
    for (const entry of getOverallRankings().slice(0, topPerRole)) {
      const speciesId = speciesNameToChoosableId(entry.Pokemon);
      if (speciesId) {
        overallTop.add(speciesId);
      }
    }

    const roleSpecificThreats = new Set<string>();
    const roleRankings = [
      getLeadsRankings(),
      getSwitchesRankings(),
      getClosersRankings(),
    ];

    for (const rankings of roleRankings) {
      for (const entry of rankings.slice(0, topPerRole)) {
        const speciesId = speciesNameToChoosableId(entry.Pokemon);
        if (speciesId && !overallTop.has(speciesId)) {
          roleSpecificThreats.add(speciesId);
        }
      }
    }

    expect(roleSpecificThreats.size).toBeGreaterThan(0);

    for (const speciesId of roleSpecificThreats) {
      expect(threats).toContain(speciesId);
    }
  });
});

describe('getOptimalMoveset', () => {
  it('converts punctuation in ranking move names to PvPoke move ids', () => {
    expect(
      getOptimalMoveset('Golisopod', 'battle-frontier-coupe-du-sillage'),
    ).toEqual({
      fastMove: 'FURY_CUTTER',
      chargedMove1: 'X_SCISSOR',
      chargedMove2: 'AQUA_JET',
    });
  });

  it('never returns a rejected ranked default moveset', () => {
    const moveset = getOptimalMoveset('Muk', 'master-league');

    expect(getMoveAvailability('muk', 'ACID', 'master-league').kind).toBe(
      'excluded',
    );
    expect(moveset.fastMove).not.toBe('ACID');
    expect(moveset).toEqual({
      fastMove: expect.any(String),
      chargedMove1: expect.any(String),
      chargedMove2: expect.any(String),
    });
    for (const moveId of Object.values(moveset)) {
      expect(
        getMoveAvailability('muk', moveId ?? '', 'master-league').kind,
      ).not.toBe('excluded');
    }
  });

  it('keeps every checked-in Overall moveset eligible', () => {
    const rejectedMoves = getBattleFormats()
      .filter((format) => !format.unavailableReason)
      .flatMap((format) => {
        return getOverallRankings(format.id).flatMap((ranking) => {
          const pokemon = getPokemonBySpeciesName(ranking.Pokemon);
          if (!pokemon) {
            return [
              {
                formatId: format.id,
                speciesId: ranking.Pokemon,
                reason: 'Pokemon does not resolve',
              },
            ];
          }

          const moveset = getOptimalMoveset(ranking.Pokemon, format.id);
          return [
            moveset.fastMove,
            moveset.chargedMove1,
            moveset.chargedMove2,
          ].flatMap((moveId, slot) => {
            if (
              slot === 2 &&
              moveId === null &&
              getSoleEligibleChargedMove(pokemon, format.id) ===
                moveset.chargedMove1
            )
              return [];
            if (!moveId) {
              return [
                {
                  formatId: format.id,
                  speciesId: pokemon.speciesId,
                  reason: 'Moveset is incomplete',
                },
              ];
            }
            const availability = getMoveAvailability(
              pokemon.speciesId,
              moveId,
              format.id,
            );
            return availability.kind === 'excluded'
              ? [
                  {
                    formatId: format.id,
                    speciesId: pokemon.speciesId,
                    moveId,
                    reason: availability.reason,
                  },
                ]
              : [];
          });
        });
      });

    expect(rejectedMoves).toEqual([]);
  });

  it('resolves stateful move names against the canonical species movepool', () => {
    expect(getOptimalMoveset('Morpeko (Full Belly)')).toEqual({
      fastMove: 'THUNDER_SHOCK',
      chargedMove1: 'AURA_WHEEL_ELECTRIC',
      chargedMove2: 'PSYCHIC_FANGS',
    });
    expect(getOptimalMoveset('Aegislash (Shield)')).toEqual({
      fastMove: 'AEGISLASH_CHARGE_PSYCHO_CUT',
      chargedMove1: 'SHADOW_BALL',
      chargedMove2: 'GYRO_BALL',
    });
  });
});
