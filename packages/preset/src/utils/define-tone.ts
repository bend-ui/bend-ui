import { defineSemanticTokens } from '@pandacss/dev';
import { SemanticToken } from '@pandacss/types';
import merge from 'deepmerge';
import { ColorRamp, createColorScale } from './create-color-scale';

type DeepPartial<T> = T extends object
  ? {
      [P in keyof T]?: DeepPartial<T[P]>;
    }
  : T;

export interface DefineToneTokens {
  fill?: Partial<Record<string, SemanticToken>>;
  text?: Partial<Record<string, SemanticToken>>;
  stroke?: Partial<Record<string, SemanticToken>>;
  icon?: Partial<Record<string, SemanticToken>>;
}

export interface DefineToneOptions {
  scale: string;
  baseShade?: ColorRamp;
  /** Text and icon colour on the solid (step 9) fill. Defaults to white. */
  solidForeground?: string;
  overrides?: DeepPartial<DefineToneTokens>;
}

/**
 * Legacy fill/text/stroke/icon roles, mapped onto the tone's twelve-step scale
 * (`{colors.<tone>.1}` to `{colors.<tone>.12}`). Each step has designed light
 * and dark values, so these roles hold up in both colour modes without
 * recipe-level `_dark` patches. Rest, hover and pressed move one way from the
 * fill: solid → hover → active for solids, 3 → 4 → 5 for weak fills.
 *
 * New recipes should use the canonical roles (`fill.accent`,
 * `fill.accent.soft`, `surface`, `foreground`, …); these remain until recipes
 * migrate.
 */
const generateDefaultTokens = (tone: string, onSolid: string) => {
  // The legacy brand tone is `primary`; its canonical roles live on `accent`.
  const role = `fill.${tone === 'primary' ? 'accent' : tone}`;
  const step = (n: number) => ({ value: `{colors.${tone}.${n}}` });
  // Coloured tones read their solid roles (contrast-adjusted, see
  // color-roles.ts); neutral has no solid role and reads its steps.
  const solid = (state?: 'hover' | 'active') =>
    tone === 'neutral'
      ? step(state === 'active' ? 11 : state === 'hover' ? 10 : 9)
      : { value: `{colors.${role}${state ? `.${state}` : ''}}` };
  // Control boundaries: the solid in light mode, a lighter step in dark mode,
  // where the darkened solid would sink into dark surfaces.
  const boundary = (darkStep: number) => ({
    value: {
      base: solid().value,
      _light: solid().value,
      _dark: `{colors.${tone}.${darkStep}}`,
    },
  });
  return defineSemanticTokens.colors({
    fill: {
      DEFAULT: solid(),
      strong: solid('hover'),
      weak: {
        DEFAULT: step(3),
        hover: step(4),
      },
      weaker: step(2),
      hover: solid('hover'),
      active: solid('active'),
      focus: solid('hover'),
      disabled: step(6),
      selected: solid(),
      inverse: {
        strong: step(1),
        weak: step(2),
      },
    },
    text: {
      // Coloured text keeps its hue (the contrast-adjusted step 11 the soft
      // tint uses); neutral text is step 12.
      DEFAULT:
        tone === 'neutral'
          ? step(12)
          : { value: `{colors.${role}.soft.foreground}` },
      strong: step(12),
      weak: step(11),
      weaker: step(11),
      inverse: {
        strong: { value: onSolid },
        weak: { value: onSolid },
        disabled: step(6),
      },
      disabled: step(8),
      selected: step(11),
    },
    stroke: {
      // Coloured strokes mark checked and focused controls: use the
      // contrast-adjusted solid so they reach 3:1.
      DEFAULT: tone === 'neutral' ? step(8) : boundary(9),
      strong: tone === 'neutral' ? step(9) : boundary(10),
      weak: step(6),
      disabled: step(6),
      focus: tone === 'neutral' ? step(8) : boundary(9),
      selected: tone === 'neutral' ? solid() : boundary(9),
      inverse: {
        strong: step(12),
        weak: step(11),
        disabled: step(8),
      },
    },
    icon: {
      DEFAULT: step(11),
      disabled: step(8),
      inverse: {
        strong: { value: onSolid },
        weak: { value: onSolid },
        disabled: step(6),
      },
    },
  });
};

type ToneTokens = ReturnType<typeof generateDefaultTokens>;

export function defineTone(name: string, options: DefineToneOptions) {
  const {
    scale,
    baseShade = '500',
    solidForeground = '{colors.white}',
    overrides = {},
  } = options;

  const toneRamp = createColorScale(scale, baseShade);

  const defaultTokens = generateDefaultTokens(name, solidForeground);

  const mergedTokens = merge(defaultTokens, overrides, {
    // Stop merging when we hit a 'value' property (leaf nodes)
    isMergeableObject: (value: unknown) =>
      typeof value === 'object' &&
      value !== null &&
      !('value' in value) &&
      !Array.isArray(value),
  }) as ToneTokens;

  return defineSemanticTokens.colors({
    ...toneRamp,
    ...mergedTokens,
  });
}
