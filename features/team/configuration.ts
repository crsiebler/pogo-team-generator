const getBaseSpeciesName = (pokemonName: string): string =>
  pokemonName
    .replace(/\s*\([^)]*\)\s*/g, '')
    .trim()
    .toLowerCase();

export const hasDuplicateBaseSpecies = (pokemon: string[]): boolean => {
  const seenBaseSpecies = new Set<string>();

  for (const name of pokemon) {
    const baseSpecies = getBaseSpeciesName(name);
    if (!baseSpecies) {
      continue;
    }

    if (seenBaseSpecies.has(baseSpecies)) {
      return true;
    }

    seenBaseSpecies.add(baseSpecies);
  }

  return false;
};
