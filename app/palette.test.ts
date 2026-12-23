import { readFileSync } from 'node:fs';
import { contrastRatio } from '@crsiebler/design-tokens';
import { expect, it } from 'vitest';

const css = readFileSync('app/globals.css', 'utf8');

it.each([':root', '.dark'])(
  '%s colors meet contrast thresholds',
  (selector) => {
    const rule = css.split(selector + ' {')[1].split('}')[0];
    const colors = Object.fromEntries(
      Array.from(
        rule.matchAll(/--([\w-]+): (#[0-9a-f]{6});/gi),
        ([, name, value]) => [name, value],
      ),
    );

    function check(ink: string, surface: string, minimum = 4.5): void {
      expect(
        contrastRatio(colors[ink], colors[surface]),
        ink + ' on ' + surface,
      ).toBeGreaterThanOrEqual(minimum);
    }

    check('primary-foreground', 'primary');
    check('primary-foreground', 'primary-hover');
    check('primary-foreground', 'primary-pressed');
    check('secondary-foreground', 'secondary');
    check('ring', 'accent', 3);
    check('muted-foreground', 'accent');
    check('foreground', 'accent', 3);
    check('foreground', 'card', 3);
    for (const role of [
      'ring',
      'accent',
      'accent-foreground',
      'secondary',
      'foreground',
      'muted-foreground',
    ]) {
      expect(
        [colors.primary, colors['primary-hover'], colors['primary-pressed']],
        role,
      ).not.toContain(colors[role]);
    }
    check('accent-foreground', 'accent');
    check('destructive-foreground', 'destructive');
    for (const surface of ['background', 'card', 'muted', 'input']) {
      check('foreground', surface);
      check('muted-foreground', surface);
      check('ring', surface, 3);
    }
  },
);

it('keeps every type badge label readable against its own color', () => {
  const badges = readFileSync('components/atoms/Badge/Badge.tsx', 'utf8');
  const types = [...css.matchAll(/--color-([a-z-]+): (#[a-f0-9]{6});/gi)];
  expect(types).toHaveLength(18);
  for (const [, name, fill] of types) {
    const match = badges.match(
      new RegExp('bg-' + name + ' text-(white|black)'),
    );
    expect(match, name).not.toBeNull();
    expect(
      contrastRatio(fill, match?.[1] === 'white' ? '#ffffff' : '#000000'),
      name,
    ).toBeGreaterThanOrEqual(4.5);
  }
});
