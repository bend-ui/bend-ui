import { describe, expect, it } from 'vitest';
import { createTheme } from './create-theme';
import { colors } from '../semanticTokens/colors';
import { colorRamp } from '../utils/create-color-scale';

type TokenTree = { [key: string]: TokenTree | { value: unknown } };

describe('semantic token customization contract', () => {
  it('routes the legacy error palette option through danger and its compatibility aliases', () => {
    const palette = createTheme({
      errorColor: 'purple',
      defaultErrorColor: '700',
    }).semanticTokens?.colors as Record<
      string,
      Record<string, { value: unknown }>
    >;

    expect(palette.danger.DEFAULT.value).toBe('{colors.purple.700}');
    for (const shade of colorRamp) {
      expect(palette.danger[shade].value).toBe(`{colors.purple.${shade}}`);
      expect(palette.error[shade].value).toBe(`{colors.danger.${shade}}`);
    }
    expect(palette.error.DEFAULT.value).toBe('{colors.fill.danger}');
  });

  it('rebinds danger role trees within each selected Theme scope', () => {
    const palette = createTheme({ errorColor: 'purple' }).semanticTokens
      ?.colors as unknown as Record<string, Record<string, unknown>>;
    for (const role of ['text', 'stroke', 'icon'] as const) {
      expect(palette[role].danger).toEqual(colors[role].danger);
    }
    for (const role of ['fill', 'text', 'stroke', 'icon'] as const) {
      expect(palette.danger[role]).toEqual(colors.danger[role]);
    }
    // The solid follows the Theme's ramp; legacy keys still read it.
    expect(palette.fill.danger).toMatchObject({
      DEFAULT: { value: { base: '{colors.danger.9}' } },
      strong: { value: { base: '{colors.fill.danger.hover}' } },
    });
    expect(palette.stroke.danger).toMatchObject({
      DEFAULT: {
        value: { base: '{colors.fill.danger}', _dark: '{colors.danger.9}' },
      },
    });
    expect(palette.danger['9']).toMatchObject({
      value: { base: '{colors.danger.500}' },
    });
  });

  it('makes every tone-first leaf follow its canonical role-first override', () => {
    const tokens = colors as unknown as Record<
      string,
      Record<string, TokenTree>
    >;
    for (const tone of [
      'neutral',
      'primary',
      'danger',
      'warning',
      'success',
      'info',
    ]) {
      for (const role of ['fill', 'text', 'stroke', 'icon']) {
        const check = (tree: TokenTree, path: string[]) => {
          for (const [key, token] of Object.entries(tree)) {
            const next = key === 'DEFAULT' ? path : [...path, key];
            if ('value' in token) {
              // Reference tokens are re-declared per colour mode.
              const value = token.value as string | { base: string };
              const ref = typeof value === 'string' ? value : value.base;
              expect(ref).toBe(`{${next.join('.')}}`);
            } else check(token as TokenTree, next);
          }
        };
        check(tokens[tone][role], [
          'colors',
          role,
          ...(tone === 'neutral' ? [] : [tone]),
        ]);
      }
    }
  });

  it('preserves independent light and dark neutral aliases', () => {
    const palette = createTheme({ neutralColor: 'slate' }).semanticTokens
      ?.colors as unknown as Record<string, Record<string, TokenTree>>;
    expect(palette.neutral['50'].value).toEqual({
      _light: '{colors.slate.50}',
      _dark: '{colors.slate.950}',
    });
  });
});
