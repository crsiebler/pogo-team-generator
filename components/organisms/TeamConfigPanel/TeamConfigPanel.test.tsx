import { fireEvent, render, screen, within } from '@testing-library/react';
import { vi } from 'vitest';
import { TeamConfigPanel } from './TeamConfigPanel';
import { getSelectableBattleFormats } from '@/lib/data/battleFormats';

vi.mock('@/components/molecules', () => ({
  ModeSelector: () => <div>Mode Selector</div>,
}));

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
  it('shows only the fixed Pick 6 format for Play Pokemon', () => {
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
    expect(screen.getByText('Show 6 Pick 3 · Open Sheets')).toBeInTheDocument();
    expect(screen.getByText(/Best Buddy CP boost/)).toBeInTheDocument();
    expect(
      screen.getByText(/Mimikyu is eligible and included/),
    ).toBeInTheDocument();
    expect(screen.queryByText('Mode Selector')).not.toBeInTheDocument();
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

  it('shows the tournament format selector for non-Battle Frontier formats', () => {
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

    expect(screen.getByText('Tournament Format')).toBeInTheDocument();
    expect(screen.getByText('Mode Selector')).toBeInTheDocument();
  });

  it.each([
    'battle-frontier-tsuki-cup',
    'laic-2027-cup',
    'laic-2027-gbl-cup',
    'holiday-cup',
    'euic-2027-cup',
    'devon-trail-cup',
    'devon-fable-cup',
    'devon-paw-cup',
    'gymbreakers-season-7',
  ] as const)('hides the tournament format selector for %s', (formatId) => {
    render(
      <TeamConfigPanel
        pokemonList={[]}
        selectedFormatId={formatId}
        onFormatChange={vi.fn()}
        mode="PlayPokemon"
        onModeChange={vi.fn()}
        onAnchorsChange={vi.fn()}
        onExclusionsChange={vi.fn()}
        onGenerate={vi.fn()}
        isGenerating={false}
      />,
    );

    expect(screen.queryByText('Tournament Format')).not.toBeInTheDocument();
    expect(screen.queryByText('Mode Selector')).not.toBeInTheDocument();
  });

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
