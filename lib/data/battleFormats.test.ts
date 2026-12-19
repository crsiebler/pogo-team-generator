import { readFileSync } from 'node:fs';
import path from 'node:path';
import {
  BATTLE_FORMATS,
  assertBattleFormatAvailable,
  DEFAULT_BATTLE_FORMAT_ID,
  getBattleFormatById,
  getBattleFormats,
  getSelectableBattleFormats,
  hasOneMegaLimitForFormat,
  isBattleFrontierFormatId,
  isBattleFormatId,
  type BattleFormatId,
} from './battleFormats';

describe('battle format catalog', () => {
  it('contains the supported formats in priority order', () => {
    expect(BATTLE_FORMATS.map((format) => format.label)).toEqual([
      'Great League',
      'Little Cup',
      'Willpower Cup: Great League Edition',
      'Mega Great League',
      'Ultra League',
      'Mega Ultra League',
      'Master League',
      'Mega Master League',
      'Battle Frontier (Copa Diluvio)',
      'Battle Frontier (Tsuki Cup)',
      'Battle Frontier (Liga Ultra)',
      'Battle Frontier (Coupe du Sillage)',
      'LAIC 2027 Championship Series Cup',
      'LAIC 2027 Cup (GBL)',
      'Retro Cup',
      'Mountain Cup',
      'Holiday Cup',
      'EUIC 2027 Championship Series Cup',
      'Battle Frontier (Spectral)',
      'Battle Frontier (Cauldron)',
      'Battle Frontier (Master)',
      'Play! Pokémon',
      'Fantasy Cup',
      'Mega Halloween Cup',
      'Devon Trail Cup',
      'Devon Fable Cup',
      'Devon Paw Cup',
      'Gymbreakers Invitational Season 7',
      'Master Premier Cup',
    ]);
  });

  it('looks up Play! Pokémon at 1500 CP', () => {
    expect(getBattleFormatById('play-pokemon')).toEqual({
      id: 'play-pokemon',
      label: 'Play! Pokémon',
      cup: 'playpokemon',
      cp: 1500,
    });
  });

  it('defaults to Great League', () => {
    expect(DEFAULT_BATTLE_FORMAT_ID).toBe<BattleFormatId>('great-league');
  });

  it('validates known format ids', () => {
    expect(isBattleFormatId('great-league')).toBe(true);
    expect(isBattleFormatId('little-cup')).toBe(true);
    expect(isBattleFormatId('willpower-cup')).toBe(true);
    expect(isBattleFormatId('mega-great-league')).toBe(true);
    expect(isBattleFormatId('ultra-league')).toBe(true);
    expect(isBattleFormatId('mega-ultra-league')).toBe(true);
    expect(isBattleFormatId('master-league')).toBe(true);
    expect(isBattleFormatId('mega-master-league')).toBe(true);
    expect(isBattleFormatId('battle-frontier-copa-diluvio')).toBe(true);
    expect(isBattleFormatId('battle-frontier-tsuki-cup')).toBe(true);
    expect(isBattleFormatId('battle-frontier-liga-ultra')).toBe(true);
    expect(isBattleFormatId('battle-frontier-coupe-du-sillage')).toBe(true);
    expect(isBattleFormatId('laic-2027-cup')).toBe(true);
    expect(isBattleFormatId('laic-2027-gbl-cup')).toBe(true);
    expect(isBattleFormatId('retro-cup')).toBe(true);
    expect(isBattleFormatId('mountain-cup')).toBe(true);
    expect(isBattleFormatId('spectral-cup')).toBe(true);
    expect(isBattleFormatId('cauldron-cup')).toBe(true);
    expect(isBattleFormatId('battle-frontier-master')).toBe(true);
    expect(isBattleFormatId('master-premier-cup')).toBe(true);
    expect(isBattleFormatId('fantasy-cup')).toBe(true);
  });

  it('rejects unknown format ids', () => {
    expect(isBattleFormatId('kanto-cup')).toBe(false);
    expect(isBattleFormatId('spring-cup')).toBe(false);
    expect(isBattleFormatId('jungle-cup')).toBe(false);
    expect(isBattleFormatId('summer-cup')).toBe(false);
    expect(isBattleFormatId('')).toBe(false);
  });

  it('looks up format metadata by id', () => {
    expect(getBattleFormatById('great-league')).toEqual({
      id: 'great-league',
      label: 'Great League',
      cup: 'all',
      cp: 1500,
    });

    expect(getBattleFormatById('willpower-cup')).toEqual({
      id: 'willpower-cup',
      label: 'Willpower Cup: Great League Edition',
      cup: 'willpower',
      cp: 1500,
    });

    expect(getBattleFormatById('mega-great-league')).toEqual({
      id: 'mega-great-league',
      label: 'Mega Great League',
      cup: 'mega',
      cp: 1500,
    });

    expect(getBattleFormatById('mega-ultra-league')).toEqual({
      id: 'mega-ultra-league',
      label: 'Mega Ultra League',
      cup: 'mega',
      cp: 2500,
    });

    expect(getBattleFormatById('mega-master-league')).toEqual({
      id: 'mega-master-league',
      label: 'Mega Master League',
      cup: 'mega',
      cp: 10000,
    });

    expect(getBattleFormatById('battle-frontier-copa-diluvio')).toEqual({
      id: 'battle-frontier-copa-diluvio',
      label: 'Battle Frontier (Copa Diluvio)',
      cup: 'copadiluvio',
      cp: 1500,
    });

    expect(getBattleFormatById('battle-frontier-tsuki-cup')).toEqual({
      id: 'battle-frontier-tsuki-cup',
      label: 'Battle Frontier (Tsuki Cup)',
      cup: 'tsuki',
      cp: 1500,
    });

    expect(getBattleFormatById('battle-frontier-liga-ultra')).toEqual({
      id: 'battle-frontier-liga-ultra',
      label: 'Battle Frontier (Liga Ultra)',
      cup: 'ligaultra',
      cp: 2500,
    });

    expect(getBattleFormatById('battle-frontier-coupe-du-sillage')).toEqual({
      id: 'battle-frontier-coupe-du-sillage',
      label: 'Battle Frontier (Coupe du Sillage)',
      cup: 'coupedusillage',
      cp: 10000,
    });

    expect(getBattleFormatById('little-cup')).toEqual({
      id: 'little-cup',
      label: 'Little Cup',
      cup: 'little',
      cp: 500,
    });
    expect(getBattleFormatById('kanto-cup')).toBeUndefined();
    expect(getBattleFormatById('spring-cup')).toBeUndefined();
    expect(getBattleFormatById('jungle-cup')).toBeUndefined();
    expect(getBattleFormatById('master-premier-cup')).toMatchObject({
      cup: 'premier',
      cp: 10000,
    });
    expect(getBattleFormatById('retro-cup')).toEqual({
      id: 'retro-cup',
      label: 'Retro Cup',
      cup: 'retro',
      cp: 1500,
    });
    expect(getBattleFormatById('fantasy-cup')).toMatchObject({
      cup: 'fantasy',
      cp: 1500,
    });
    expect(getBattleFormatById('summer-cup')).toBeUndefined();
    expect(getBattleFormatById('naic-2026-championship-cup')).toBeUndefined();
    expect(getBattleFormatById('battle-frontier-bayou-cup')).toBeUndefined();
    expect(
      getBattleFormatById('battle-frontier-spellcraft-cup'),
    ).toBeUndefined();
    expect(getBattleFormatById('battle-frontier-ul-retro')).toBeUndefined();
    expect(getBattleFormatById('laic-2027-cup')).toEqual({
      id: 'laic-2027-cup',
      label: 'LAIC 2027 Championship Series Cup',
      cup: 'laic2027',
      cp: 1500,
    });
    expect(getBattleFormatById('mountain-cup')).toEqual({
      id: 'mountain-cup',
      label: 'Mountain Cup',
      cup: 'mountain',
      cp: 1500,
    });
    expect(getBattleFormatById('spectral-cup')).toEqual({
      id: 'spectral-cup',
      label: 'Battle Frontier (Spectral)',
      cup: 'spectral',
      cp: 1500,
    });
    expect(getBattleFormatById('cauldron-cup')).toEqual({
      id: 'cauldron-cup',
      label: 'Battle Frontier (Cauldron)',
      cup: 'cauldron',
      cp: 2500,
    });
    expect(getBattleFormatById('battle-frontier-master')).toEqual({
      id: 'battle-frontier-master',
      label: 'Battle Frontier (Master)',
      cup: 'battlefrontiermaster',
      cp: 10000,
    });
  });

  it('returns a read-only format list via helper', () => {
    expect(getBattleFormats()).toEqual(BATTLE_FORMATS);
  });

  it('returns selectable formats in PvPoke dropdown order', () => {
    expect(getSelectableBattleFormats().map(({ id }) => id)).toEqual([
      'great-league',
      'ultra-league',
      'master-league',
      'play-pokemon',
      'mega-great-league',
      'mega-ultra-league',
      'mega-master-league',
      'mountain-cup',
      'holiday-cup',
      'euic-2027-cup',
      'spectral-cup',
      'cauldron-cup',
      'battle-frontier-master',
      'devon-paw-cup',
      'gymbreakers-season-7',
    ]);
  });

  it('retains LAIC GBL data without exposing the retired format', () => {
    expect(getBattleFormatById('laic-2027-gbl-cup')).toMatchObject({
      cup: 'laic2027gbl',
      cp: 1500,
    });
    expect(() =>
      assertBattleFormatAvailable('laic-2027-gbl-cup'),
    ).not.toThrow();
    expect(getSelectableBattleFormats().map(({ id }) => id)).not.toContain(
      'laic-2027-gbl-cup',
    );
  });

  it('matches the fixed formats in the vendored PvPoke rankings selector', () => {
    const source: Array<{
      cup: string;
      cp: number;
      showFormat: boolean;
      hideRankings?: boolean;
    }> = JSON.parse(
      readFileSync(
        path.join(
          process.cwd(),
          'vendor/pvpoke/src/data/gamemaster/formats.json',
        ),
        'utf8',
      ),
    );
    const pvpokeFormats = [
      { cup: 'all', cp: 1500 },
      { cup: 'all', cp: 2500 },
      { cup: 'all', cp: 10000 },
      ...source
        .filter(
          ({ cup, showFormat, hideRankings }) =>
            showFormat && !hideRankings && cup !== 'custom',
        )
        .map(({ cup, cp }) => ({ cup, cp })),
    ];
    expect(
      getSelectableBattleFormats()
        .filter(({ id }) => id !== 'play-pokemon')
        .map(({ cup, cp }) => ({ cup, cp })),
    ).toEqual(
      pvpokeFormats.filter(({ cup, cp }) => {
        const format = BATTLE_FORMATS.find(
          (candidate) => candidate.cup === cup && candidate.cp === cp,
        );
        // Unavailable catalog entries retain sync metadata but cannot generate.
        return !format?.unavailableReason;
      }),
    );
  });

  it('identifies Battle Frontier formats', () => {
    expect(isBattleFrontierFormatId('battle-frontier-copa-diluvio')).toBe(true);
    expect(isBattleFrontierFormatId('battle-frontier-tsuki-cup')).toBe(true);
    expect(isBattleFrontierFormatId('battle-frontier-liga-ultra')).toBe(true);
    expect(isBattleFrontierFormatId('battle-frontier-coupe-du-sillage')).toBe(
      true,
    );
    expect(isBattleFrontierFormatId('spectral-cup')).toBe(true);
    expect(isBattleFrontierFormatId('cauldron-cup')).toBe(true);
    expect(isBattleFrontierFormatId('great-league')).toBe(false);
    expect(isBattleFrontierFormatId('mega-master-league')).toBe(false);
  });

  it('identifies formats with a one-Mega team limit', () => {
    expect(hasOneMegaLimitForFormat('battle-frontier-liga-ultra')).toBe(true);
    expect(hasOneMegaLimitForFormat('mega-great-league')).toBe(true);
    expect(hasOneMegaLimitForFormat('mega-ultra-league')).toBe(true);
    expect(hasOneMegaLimitForFormat('mega-master-league')).toBe(true);
    expect(hasOneMegaLimitForFormat('battle-frontier-coupe-du-sillage')).toBe(
      true,
    );
    expect(hasOneMegaLimitForFormat('laic-2027-cup')).toBe(true);
    expect(hasOneMegaLimitForFormat('euic-2027-cup')).toBe(true);
    expect(hasOneMegaLimitForFormat('devon-paw-cup')).toBe(true);
    expect(hasOneMegaLimitForFormat('holiday-cup')).toBe(false);
    expect(hasOneMegaLimitForFormat('cauldron-cup')).toBe(true);
    expect(hasOneMegaLimitForFormat('mega-halloween-cup')).toBe(true);
    expect(hasOneMegaLimitForFormat('fantasy-cup')).toBe(false);
    expect(hasOneMegaLimitForFormat('master-league')).toBe(false);
    expect(hasOneMegaLimitForFormat('battle-frontier-master')).toBe(true);
    expect(hasOneMegaLimitForFormat('battle-frontier-tsuki-cup')).toBe(false);
    expect(hasOneMegaLimitForFormat(undefined)).toBe(false);
  });
});
