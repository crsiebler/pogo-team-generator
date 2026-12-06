import { expect, it, vi } from 'vitest';
import { runSync } from './index';

const { unlinkSync, rmSync } = vi.hoisted(() => ({
  unlinkSync: vi.fn(),
  rmSync: vi.fn(),
}));

vi.mock('fs', async (importOriginal) => ({
  ...(await importOriginal<typeof import('fs')>()),
  unlinkSync,
  rmSync,
}));
vi.mock('./playPokemonSource', () => ({
  preparePlayPokemonSource: vi.fn(async (sourcePath: string) => sourcePath),
}));
vi.mock('./gamemaster', () => ({
  fetchPokemonData: vi.fn(async () => {
    throw new Error('stop before data writes');
  }),
  fetchMovesData: vi.fn(),
}));

it('preserves existing and retired data before refreshing the full sync', async () => {
  await expect(runSync({})).rejects.toThrow('stop before data writes');
  expect(unlinkSync).not.toHaveBeenCalled();
  expect(rmSync).not.toHaveBeenCalled();
});
