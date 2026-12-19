export interface BattleFormat {
  id: BattleFormatId;
  label: string;
  cup:
    | 'playpokemon'
    | 'all'
    | 'copadiluvio'
    | 'tsuki'
    | 'ligaultra'
    | 'coupedusillage'
    | 'willpower'
    | 'mega'
    | 'laic2027'
    | 'laic2027gbl'
    | 'retro'
    | 'little'
    | 'mountain'
    | 'holiday'
    | 'euic2027'
    | 'spectral'
    | 'cauldron'
    | 'battlefrontiermaster'
    | 'fantasy'
    | 'halloweenmega'
    | 'trail'
    | 'fable'
    | 'paw'
    | 'gymbreakers'
    | 'premier';
  cp: 500 | 1500 | 2500 | 10000;
  /** Blocks runtime use while keeping metadata available to sync tooling. */
  unavailableReason?: string;
}

/**
 * Supported battle format identifiers.
 */
export type BattleFormatId =
  | 'play-pokemon'
  | 'great-league'
  | 'little-cup'
  | 'mega-great-league'
  | 'ultra-league'
  | 'mega-ultra-league'
  | 'master-league'
  | 'mega-master-league'
  | 'battle-frontier-copa-diluvio'
  | 'battle-frontier-tsuki-cup'
  | 'battle-frontier-liga-ultra'
  | 'battle-frontier-coupe-du-sillage'
  | 'laic-2027-cup'
  | 'laic-2027-gbl-cup'
  | 'retro-cup'
  | 'mountain-cup'
  | 'holiday-cup'
  | 'euic-2027-cup'
  | 'spectral-cup'
  | 'cauldron-cup'
  | 'battle-frontier-master'
  | 'willpower-cup'
  | 'fantasy-cup'
  | 'mega-halloween-cup'
  | 'devon-trail-cup'
  | 'devon-fable-cup'
  | 'devon-paw-cup'
  | 'gymbreakers-season-7'
  | 'master-premier-cup';

/**
 * Catalog of supported battle formats.
 */
export const BATTLE_FORMATS: readonly BattleFormat[] = [
  {
    id: 'great-league',
    label: 'Great League',
    cup: 'all',
    cp: 1500,
  },
  {
    id: 'little-cup',
    label: 'Little Cup',
    cup: 'little',
    cp: 500,
  },
  {
    id: 'willpower-cup',
    label: 'Willpower Cup: Great League Edition',
    cup: 'willpower',
    cp: 1500,
  },
  {
    id: 'mega-great-league',
    label: 'Mega Great League',
    cup: 'mega',
    cp: 1500,
  },
  {
    id: 'ultra-league',
    label: 'Ultra League',
    cup: 'all',
    cp: 2500,
  },
  {
    id: 'mega-ultra-league',
    label: 'Mega Ultra League',
    cup: 'mega',
    cp: 2500,
  },
  {
    id: 'master-league',
    label: 'Master League',
    cup: 'all',
    cp: 10000,
  },
  {
    id: 'mega-master-league',
    label: 'Mega Master League',
    cup: 'mega',
    cp: 10000,
  },
  {
    id: 'battle-frontier-copa-diluvio',
    label: 'Battle Frontier (Copa Diluvio)',
    cup: 'copadiluvio',
    cp: 1500,
  },
  {
    id: 'battle-frontier-tsuki-cup',
    label: 'Battle Frontier (Tsuki Cup)',
    cup: 'tsuki',
    cp: 1500,
  },
  {
    id: 'battle-frontier-liga-ultra',
    label: 'Battle Frontier (Liga Ultra)',
    cup: 'ligaultra',
    cp: 2500,
  },
  {
    id: 'battle-frontier-coupe-du-sillage',
    label: 'Battle Frontier (Coupe du Sillage)',
    cup: 'coupedusillage',
    cp: 10000,
  },
  {
    id: 'laic-2027-cup',
    label: 'LAIC 2027 Championship Series Cup',
    cup: 'laic2027',
    cp: 1500,
  },
  {
    id: 'laic-2027-gbl-cup',
    label: 'LAIC 2027 Cup (GBL)',
    cup: 'laic2027gbl',
    cp: 1500,
  },
  {
    id: 'retro-cup',
    label: 'Retro Cup',
    cup: 'retro',
    cp: 1500,
  },
  { id: 'mountain-cup', label: 'Mountain Cup', cup: 'mountain', cp: 1500 },
  { id: 'holiday-cup', label: 'Holiday Cup', cup: 'holiday', cp: 1500 },
  {
    id: 'euic-2027-cup',
    label: 'EUIC 2027 Championship Series Cup',
    cup: 'euic2027',
    cp: 1500,
  },
  {
    id: 'spectral-cup',
    label: 'Battle Frontier (Spectral)',
    cup: 'spectral',
    cp: 1500,
  },
  {
    id: 'cauldron-cup',
    label: 'Battle Frontier (Cauldron)',
    cup: 'cauldron',
    cp: 2500,
  },
  {
    id: 'battle-frontier-master',
    label: 'Battle Frontier (Master)',
    cup: 'battlefrontiermaster',
    cp: 10000,
  },
  {
    id: 'play-pokemon',
    label: 'Play! Pokémon',
    cup: 'playpokemon',
    cp: 1500,
  },
  { id: 'fantasy-cup', label: 'Fantasy Cup', cup: 'fantasy', cp: 1500 },
  {
    id: 'mega-halloween-cup',
    label: 'Mega Halloween Cup',
    cup: 'halloweenmega',
    cp: 1500,
  },
  { id: 'devon-trail-cup', label: 'Devon Trail Cup', cup: 'trail', cp: 1500 },
  { id: 'devon-fable-cup', label: 'Devon Fable Cup', cup: 'fable', cp: 1500 },
  { id: 'devon-paw-cup', label: 'Devon Paw Cup', cup: 'paw', cp: 1500 },
  {
    id: 'gymbreakers-season-7',
    label: 'Gymbreakers Invitational Season 7',
    cup: 'gymbreakers',
    cp: 1500,
  },
  {
    id: 'master-premier-cup',
    label: 'Master Premier Cup',
    cup: 'premier',
    cp: 10000,
  },
];

/**
 * Default battle format id for team generation flows.
 */
export const DEFAULT_BATTLE_FORMAT_ID: BattleFormatId = 'great-league';

const oneMegaLimitFormatIds: ReadonlySet<BattleFormatId> = new Set([
  'battle-frontier-liga-ultra',
  'mega-great-league',
  'mega-ultra-league',
  'mega-master-league',
  'battle-frontier-coupe-du-sillage',
  'laic-2027-cup',
  'euic-2027-cup',
  'devon-paw-cup',
  'cauldron-cup',
  'mega-halloween-cup',
  'battle-frontier-master',
]);

const selectableBattleFormatIds: readonly BattleFormatId[] = [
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
];

const battleFormatLookup: ReadonlyMap<BattleFormatId, BattleFormat> = new Map(
  BATTLE_FORMATS.map((format) => [format.id, format]),
);

/**
 * Returns the complete supported battle format catalog.
 */
export function getBattleFormats(): readonly BattleFormat[] {
  return BATTLE_FORMATS;
}

/**
 * Returns battle formats exposed in the team configuration selector.
 */
export function getSelectableBattleFormats(): readonly BattleFormat[] {
  return selectableBattleFormatIds
    .map((formatId) => {
      const format = battleFormatLookup.get(formatId);
      if (!format) {
        throw new Error(
          `Selectable battle format '${formatId}' is unsupported`,
        );
      }

      return format;
    })
    .filter((format) => !format.unavailableReason);
}

/** An otherwise recognized format lacks verified rules for runtime use. */
export class BattleFormatUnavailableError extends Error {
  constructor(
    public readonly formatId: BattleFormatId,
    reason: string,
  ) {
    super(reason);
    this.name = 'BattleFormatUnavailableError';
  }
}

/** Reject runtime requests for formats awaiting verified current rules. */
export function assertBattleFormatAvailable(formatId: BattleFormatId): void {
  const reason = battleFormatLookup.get(formatId)?.unavailableReason;
  if (reason) {
    throw new BattleFormatUnavailableError(formatId, reason);
  }
}

/**
 * Validates a format id against the supported battle format catalog.
 */
export function isBattleFormatId(value: string): value is BattleFormatId {
  return battleFormatLookup.has(value as BattleFormatId);
}

/**
 * Returns whether teams in this format are limited to one active Mega Pokemon.
 */
export function hasOneMegaLimitForFormat(
  formatId: BattleFormatId | undefined,
): boolean {
  return formatId !== undefined && oneMegaLimitFormatIds.has(formatId);
}

/**
 * Looks up battle format metadata for a supported format id.
 */
export function getBattleFormatById(
  formatId: string,
): BattleFormat | undefined {
  if (!isBattleFormatId(formatId)) {
    return undefined;
  }

  return battleFormatLookup.get(formatId);
}

/**
 * Returns whether a supported format is part of the Battle Frontier series.
 */
export function isBattleFrontierFormatId(formatId: BattleFormatId): boolean {
  return (
    formatId.startsWith('battle-frontier-') ||
    formatId === 'spectral-cup' ||
    formatId === 'cauldron-cup'
  );
}

/** Returns whether the format only supports six-Pokemon roster generation. */
export function isPickSixOnlyFormat(formatId: BattleFormatId): boolean {
  return formatId === 'play-pokemon' || isBattleFrontierFormatId(formatId);
}
