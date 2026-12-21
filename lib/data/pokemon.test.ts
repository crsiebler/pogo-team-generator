import { describe, expect, it } from 'vitest';
import {
  getPokemonBySpeciesId,
  getRankedPokemonForFormat,
  isBattleFrontierBannedSpeciesId,
  speciesNameToId,
  validateTeamUniqueness,
} from './pokemon';

describe('Pokemon move availability data', () => {
  it('retains typed Elite and legacy move lists', () => {
    expect(getPokemonBySpeciesId('venusaur')?.eliteMoves).toContain(
      'FRENZY_PLANT',
    );
    expect(getPokemonBySpeciesId('grimer')?.legacyMoves).toContain('ACID');
  });
});

describe('speciesNameToId', () => {
  it('resolves duplicate species names to the first occurrence', () => {
    expect(speciesNameToId('Cradily')).toBe('cradily');
  });

  it('resolves non-duplicate species names normally', () => {
    expect(speciesNameToId('Cradily (Shadow)')).toBe('cradily_shadow');
  });
});

describe('validateTeamUniqueness', () => {
  it('rejects mixed variants of the same species', () => {
    expect(
      validateTeamUniqueness(['marowak', 'marowak_alolan', 'azumarill']),
    ).toBe(false);
  });

  it('accepts teams with unique species', () => {
    expect(validateTeamUniqueness(['marowak', 'azumarill', 'registeel'])).toBe(
      true,
    );
  });
});

describe('Battle Frontier bans', () => {
  it('flags the configured banned Battle Frontier species ids', () => {
    expect(isBattleFrontierBannedSpeciesId('groudon_primal')).toBe(true);
    expect(isBattleFrontierBannedSpeciesId('garchomp_mega')).toBe(true);
    expect(isBattleFrontierBannedSpeciesId('hydreigon')).toBe(false);
  });

  it('filters banned species from ranked Battle Frontier Pokemon pools', () => {
    const rankedPokemon = getRankedPokemonForFormat(
      new Set(['Garchomp (Mega)', 'Hydreigon']),
      'battle-frontier-coupe-du-sillage',
    );

    expect(rankedPokemon.map((pokemon) => pokemon.speciesName)).toEqual([
      'Hydreigon',
    ]);
  });

  it('excludes non-choosable moveset aliases from ranked candidate pools', () => {
    const rankedPokemon = getRankedPokemonForFormat(
      new Set([
        'Aegislash (Blade)',
        'Cradily',
        'Golisopod',
        'Lanturn',
        'Morpeko (Hangry)',
        'Swalot',
      ]),
      'master-league',
    );

    const rankedSpeciesIds = rankedPokemon.map((pokemon) => pokemon.speciesId);

    for (const alias of [
      'aegislash_blade',
      'cradily_b',
      'golisopodsh',
      'lanturnw',
      'morpeko_hangry',
      'swalotm',
    ]) {
      expect(rankedSpeciesIds).not.toContain(alias);
    }
  });
});
