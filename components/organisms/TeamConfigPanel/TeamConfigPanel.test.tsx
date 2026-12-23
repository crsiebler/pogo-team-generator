import { fireEvent, render, screen, within } from '@testing-library/react';
import { vi } from 'vitest';
import { TeamConfigPanel } from './TeamConfigPanel';
import { getSelectableBattleFormats } from '@/lib/data/battleFormats';

vi.mock('@/components/organisms', async () => {
  const React = await import('react');

  return {
    TeamGenerator: (props: Record<string, unknown>) => {
      const [anchorValue, setAnchorValue] = React.useState('');

      return (
        <div>
          <input
            aria-label="Anchor Mock"
            value={anchorValue}
            onChange={(event) => setAnchorValue(event.target.value)}
          />
          <div data-testid="team-generator-props">
            {Object.keys(props).join(',')}
          </div>
        </div>
      );
    },
  };
});

describe('TeamConfigPanel', () => {
  it('keeps the Play Pokémon rules next to the restricted mode buttons', () => {
    render(
      <TeamConfigPanel
        pokemonList={[]}
        selectedFormatId="play-pokemon"
        onFormatChange={vi.fn()}
        mode="PlayPokemon"
        onModeChange={vi.fn()}
        onAnchorsChange={vi.fn()}
        onExclusionsChange={vi.fn()}
        onGenerate={vi.fn()}
        isGenerating={false}
      />,
    );
    const generator = screen.getByRole('button', {
      name: 'Generate Optimized Team',
    });
    expect(
      screen
        .getAllByRole('button')
        .filter((button) => button.classList.contains('bg-primary')),
    ).toEqual([generator]);
    expect(generator).toHaveClass(
      'hover:bg-primary-hover',
      'active:bg-primary-pressed',
      'focus-visible:outline-ring',
    );
    expect(screen.getByText('Show 6 Pick 3 · Open Sheets')).toBeInTheDocument();
    expect(screen.getByText(/Best Buddy CP boost/)).toBeInTheDocument();
    expect(
      screen.getByText(/Mimikyu is eligible and included/),
    ).toBeInTheDocument();
    const modes = within(
      screen.getByRole('group', { name: 'Tournament Format' }),
    );
    expect(modes.getByRole('button', { name: /^Play! Pokémon/ })).toBeEnabled();
    expect(
      modes.getByRole('button', { name: /^GO Battle League/ }),
    ).toBeDisabled();
  });

  it('renders the battle format dropdown with expected options and default value', () => {
    render(
      <TeamConfigPanel
        pokemonList={[]}
        selectedFormatId="great-league"
        onFormatChange={vi.fn()}
        mode="PlayPokemon"
        onModeChange={vi.fn()}
        onAnchorsChange={vi.fn()}
        onExclusionsChange={vi.fn()}
        onGenerate={vi.fn()}
        isGenerating={false}
      />,
    );

    const formatSelect = screen.getByRole('combobox', {
      name: 'Battle Format',
    });
    expect(formatSelect).toHaveValue('great-league');
    expect(
      screen.queryByRole('combobox', { name: 'Search depth' }),
    ).not.toBeInTheDocument();

    const optionLabels = within(formatSelect)
      .getAllByRole('option')
      .map((option) => option.textContent);
    expect(optionLabels).toEqual(
      getSelectableBattleFormats().map((format) => format.label),
    );
    expect(optionLabels).not.toContain('Scroll Cup');
    expect(optionLabels).toContain('Play! Pokémon');
    expect(optionLabels).not.toContain('Retro Cup');
    expect(screen.queryByRole('option', { name: 'Little Cup' })).toBeNull();
    expect(
      screen.getByRole('option', { name: 'Battle Frontier (Master)' }),
    ).toHaveValue('battle-frontier-master');
  });

  it('calls onFormatChange when the selected format changes', () => {
    const onFormatChange = vi.fn();

    render(
      <TeamConfigPanel
        pokemonList={[]}
        selectedFormatId="great-league"
        onFormatChange={onFormatChange}
        mode="PlayPokemon"
        onModeChange={vi.fn()}
        onAnchorsChange={vi.fn()}
        onExclusionsChange={vi.fn()}
        onGenerate={vi.fn()}
        isGenerating={false}
      />,
    );

    fireEvent.change(screen.getByRole('combobox', { name: 'Battle Format' }), {
      target: { value: 'mega-great-league' },
    });

    expect(onFormatChange).toHaveBeenCalledWith('mega-great-league');
  });

  it('resets anchor selection UI when the selected format changes', () => {
    const { rerender } = render(
      <TeamConfigPanel
        pokemonList={[]}
        selectedFormatId="great-league"
        onFormatChange={vi.fn()}
        mode="PlayPokemon"
        onModeChange={vi.fn()}
        onAnchorsChange={vi.fn()}
        onExclusionsChange={vi.fn()}
        onGenerate={vi.fn()}
        isGenerating={false}
      />,
    );

    const anchorInput = screen.getByRole('textbox', { name: 'Anchor Mock' });
    fireEvent.change(anchorInput, { target: { value: 'Azumarill' } });

    expect(anchorInput).toHaveValue('Azumarill');

    rerender(
      <TeamConfigPanel
        pokemonList={[]}
        selectedFormatId="ultra-league"
        onFormatChange={vi.fn()}
        mode="PlayPokemon"
        onModeChange={vi.fn()}
        onAnchorsChange={vi.fn()}
        onExclusionsChange={vi.fn()}
        onGenerate={vi.fn()}
        isGenerating={false}
      />,
    );

    expect(screen.getByRole('textbox', { name: 'Anchor Mock' })).toHaveValue(
      '',
    );
  });

  it('offers both modes when the format supports either', () => {
    const onModeChange = vi.fn();
    render(
      <TeamConfigPanel
        pokemonList={[]}
        selectedFormatId="great-league"
        onFormatChange={vi.fn()}
        mode="PlayPokemon"
        onModeChange={onModeChange}
        onAnchorsChange={vi.fn()}
        onExclusionsChange={vi.fn()}
        onGenerate={vi.fn()}
        isGenerating={false}
      />,
    );

    const modes = within(
      screen.getByRole('group', { name: 'Tournament Format' }),
    );
    const showSix = modes.getByRole('button', { name: /^Play! Pokémon/ });
    const bringThree = modes.getByRole('button', { name: /^GO Battle League/ });
    expect(showSix).toBeEnabled();
    expect(showSix).toHaveAttribute('aria-pressed', 'true');
    expect(bringThree).toBeEnabled();
    expect(bringThree).toHaveAttribute('aria-pressed', 'false');

    fireEvent.click(bringThree);
    expect(onModeChange).toHaveBeenCalledWith('GBL');
  });

  it.each([
    ['battle-frontier-tsuki-cup', 'PlayPokemon'],
    ['laic-2027-cup', 'PlayPokemon'],
    ['laic-2027-gbl-cup', 'GBL'],
    ['holiday-cup', 'GBL'],
    ['euic-2027-cup', 'PlayPokemon'],
    ['devon-trail-cup', 'PlayPokemon'],
    ['devon-fable-cup', 'PlayPokemon'],
    ['devon-paw-cup', 'PlayPokemon'],
    ['gymbreakers-season-7', 'PlayPokemon'],
  ] as const)(
    'shows both modes and locks the selection for %s',
    (formatId, mode) => {
      const onModeChange = vi.fn();

      render(
        <TeamConfigPanel
          pokemonList={[]}
          selectedFormatId={formatId}
          onFormatChange={vi.fn()}
          mode={mode}
          onModeChange={onModeChange}
          onAnchorsChange={vi.fn()}
          onExclusionsChange={vi.fn()}
          onGenerate={vi.fn()}
          isGenerating={false}
        />,
      );

      const modes = within(
        screen.getByRole('group', { name: 'Tournament Format' }),
      );
      const showSix = modes.getByRole('button', { name: /^Play! Pokémon/ });
      const bringThree = modes.getByRole('button', {
        name: /^GO Battle League/,
      });
      const [allowed, unavailable] =
        mode === 'GBL' ? [bringThree, showSix] : [showSix, bringThree];

      expect(allowed).toBeEnabled();
      expect(allowed).toHaveAttribute('aria-pressed', 'true');
      expect(unavailable).toBeDisabled();
      expect(unavailable).toHaveAttribute('aria-pressed', 'false');

      fireEvent.click(unavailable);
      fireEvent.click(allowed);
      expect(onModeChange).not.toHaveBeenCalled();
    },
  );

  it('does not pass hidden feature props to TeamGenerator', () => {
    render(
      <TeamConfigPanel
        pokemonList={[]}
        selectedFormatId="great-league"
        onFormatChange={vi.fn()}
        mode="PlayPokemon"
        onModeChange={vi.fn()}
        onAnchorsChange={vi.fn()}
        onExclusionsChange={vi.fn()}
        onGenerate={vi.fn()}
        isGenerating={false}
      />,
    );

    const propNames = screen.getByTestId('team-generator-props').textContent;

    expect(propNames).not.toContain('algorithm');
    expect(propNames).not.toContain('onAlgorithmChange');
    expect(propNames).not.toContain('simulateMovesetVariants');
    expect(propNames).not.toContain('onSimulateMovesetVariantsChange');
  });
});
