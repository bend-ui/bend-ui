import type { SemanticToken } from '@pandacss/types';
import { defaultScales } from '../tokens/scales';
import {
  type ColorScale,
  rampScaleTokens,
  scaleSteps,
} from '../utils/create-scale';
import { scopeToColorMode } from '../utils/scope-to-color-mode';
import {
  composite,
  darkenForContrast,
  parseColor,
  shiftLightness,
  toHex,
} from '../utils/color-math';

/**
 * Bend UI colour roles, named after HeroUI's semantic tokens
 * (https://heroui.com): every background has a `foreground`, every colour has
 * a `soft` tint, form fields get their own `field` group.
 *
 * Values come from twelve-step scales (`tokens/scales.ts`). Role tokens point
 * at scale steps, so a Theme that replaces the steps re-colours every role.
 */

export type ToneName =
  | 'neutral'
  | 'accent'
  | 'danger'
  | 'warning'
  | 'success'
  | 'info';

export type ColorScales = Record<ToneName, ColorScale>;

export interface ColorRoleOptions {
  /** Replace any of the default scales. */
  scales?: Partial<ColorScales>;
  /**
   * Text on each colour's solid (step 9) fill. Defaults to white, and to the
   * warning scale's light step 12 for warning, whose step 9 is light.
   */
  solidForeground?: Partial<Record<Exclude<ToneName, 'neutral'>, string>>;
  /**
   * `'AA'` (default) darkens solid fills until their foreground reaches 4.5:1
   * and gives field borders 3:1. `'visual'` uses the scales' raw step 9 and a
   * lighter field border, as in the reference designs (white on the default
   * blue is 3.3:1, which passes only for large or bold text).
   */
  contrast?: 'AA' | 'visual';
}

export type Tokens = { [key: string]: SemanticToken | Tokens };

const v = (value: SemanticToken['value']): SemanticToken => ({ value });
const ref = (path: string) => `{colors.${path}}`;
const step = (tone: string, n: number | string) => ref(`${tone}.${n}`);
/** A value that differs by colour mode. */
const mode = (light: string, dark: string) =>
  v({ base: light, _light: light, _dark: dark });

/** Mode-aware tokens `1`–`12` and alpha tokens `a1`–`a12` for one scale. */
export const createScaleTokens = (scale: ColorScale): Tokens => {
  const tokens: Tokens = {};
  scaleSteps.forEach((n, i) => {
    tokens[n] = mode(scale.light[i], scale.dark[i]);
    const lightAlpha = scale.lightAlpha?.[i] ?? scale.light[i];
    const darkAlpha = scale.darkAlpha?.[i] ?? scale.dark[i];
    tokens[`a${n}`] = mode(lightAlpha, darkAlpha);
  });
  return tokens;
};

/** Point a tone's steps at another tone's, e.g. legacy `primary` → `accent`. */
export const aliasScaleTokens = (target: string): Tokens =>
  Object.fromEntries(
    scaleSteps.flatMap((n) => [
      [n, v(step(target, n))],
      [`a${n}`, v(step(target, `a${n}`))],
    ]),
  );

/** Literal colour for a token reference like `{colors.white}`. */
const literal = (value: string) =>
  value === '{colors.white}'
    ? '#ffffff'
    : value === '{colors.black}'
      ? '#000000'
      : value;

/**
 * Solid fills whose foreground reaches 4.5:1 in each mode. Hover and pressed
 * step further from the foreground (darker), so contrast only grows.
 */
const accessibleSolid = (scale: ColorScale, foreground: string) => {
  const fg = literal(foreground);
  const base = {
    light: darkenForContrast(scale.light[8], fg, 4.6),
    dark: darkenForContrast(scale.dark[8], fg, 4.6),
  };
  // Light foregrounds need darker fills; dark foregrounds (warning) also stay
  // readable because step 9 starts far above 4.5:1.
  const shift = (delta: number) =>
    mode(shiftLightness(base.light, delta), shiftLightness(base.dark, delta));
  return {
    DEFAULT: mode(base.light, base.dark),
    hover: shift(-0.04),
    active: shift(-0.08),
  };
};

/**
 * Text on a soft tint. Light step 11 sits just under 4.5:1 on hovered tints,
 * so adjust it until it passes on the hover tint over the hardest common
 * backdrop (darker in light mode, lighter in dark mode).
 */
const accessibleSoftForeground = (scale: ColorScale) => {
  const worst = (m: 'light' | 'dark', panelStep: number) => {
    const panel = parseColor(defaultScales.neutral[m][panelStep]);
    const alpha = m === 'light' ? scale.lightAlpha : scale.darkAlpha;
    const tint = parseColor(alpha?.[3] ?? scale[m][3]);
    return toHex(tint[3] < 1 ? composite(tint, panel) : tint);
  };
  // Hardest common backdrops: the tinted panel in light, the card in dark.
  return mode(
    darkenForContrast(scale.light[10], worst('light', 3), 4.6),
    darkenForContrast(scale.dark[10], worst('dark', 4), 4.6, 1),
  );
};

/** Colour roles for a solid colour: solid, hover, pressed and a soft tint. */
const colorRole = (
  tone: string,
  scale: ColorScale,
  foreground: string,
  contrast: 'AA' | 'visual',
): Tokens => ({
  ...(contrast === 'AA'
    ? accessibleSolid(scale, foreground)
    : {
        DEFAULT: v(step(tone, 9)),
        hover: v(step(tone, 10)),
        active: v(step(tone, 11)),
      }),
  foreground: v(foreground),
  soft: {
    DEFAULT: v(step(tone, 'a3')),
    hover: v(step(tone, 'a4')),
    active: v(step(tone, 'a5')),
    foreground:
      contrast === 'AA' ? accessibleSoftForeground(scale) : v(step(tone, 11)),
  },
});

/**
 * Build the scale steps and HeroUI-style colour roles. The result is a
 * `semanticTokens.colors` object; call it with your own scales to re-theme.
 */
export const createColorTokens = (options: ColorRoleOptions = {}) => {
  const scales: ColorScales = { ...defaultScales, ...options.scales };
  const contrast = options.contrast ?? 'AA';
  const role = (tone: Exclude<ToneName, 'neutral'>) =>
    colorRole(tone, scales[tone], onSolid[tone], contrast);
  const onSolid = {
    accent: '{colors.white}',
    danger: '{colors.white}',
    success: '{colors.white}',
    info: '{colors.white}',
    warning: scales.warning.light[11],
    ...options.solidForeground,
  };

  const tones = Object.fromEntries(
    (Object.keys(scales) as ToneName[]).map((tone) => [
      tone,
      createScaleTokens(scales[tone]),
    ]),
  ) as Record<ToneName, Tokens>;

  return {
    // Twelve-step scales (1–12, a1–a12) per tone.
    ...tones,

    /**
     * Paint on controls: buttons, chips, segments, checkboxes. The bare
     * `fill` is the quiet neutral; each tone adds a solid and a soft tint.
     * Large areas that hold content use `surface` instead.
     */
    fill: {
      DEFAULT: v(step('neutral', 'a3')),
      hover: v(step('neutral', 'a4')),
      active: v(step('neutral', 'a5')),
      foreground: v(step('neutral', 12)),
      soft: {
        DEFAULT: v(step('neutral', 'a2')),
        hover: v(step('neutral', 'a3')),
        active: v(step('neutral', 'a4')),
        foreground: v(step('neutral', 11)),
      },
      accent: role('accent'),
      danger: role('danger'),
      warning: role('warning'),
      success: role('success'),
      info: role('info'),
    },

    /** The app canvas. */
    background: {
      DEFAULT: v(step('neutral', 2)),
      /** Polarity flip: tooltips, dark rails. */
      inverse: {
        DEFAULT: v(step('neutral', 12)),
        foreground: v(step('neutral', 1)),
      },
    },
    foreground: v(step('neutral', 12)),

    /**
     * Content containers. Light mode separates by tint (white card on a gray
     * panel); dark mode by lightness (each level a step lighter).
     */
    surface: {
      DEFAULT: mode('{colors.white}', step('neutral', 5)),
      foreground: v(step('neutral', 12)),
      hover: mode(step('neutral', 2), step('neutral', 6)),
      /** Tinted container that holds inset surfaces. */
      secondary: {
        DEFAULT: mode(step('neutral', 4), step('neutral', 3)),
        foreground: v(step('neutral', 12)),
      },
      /** Inset well inside a surface: code, table stripes, sunken areas. */
      tertiary: {
        DEFAULT: mode(step('neutral', 2), step('neutral', 4)),
        foreground: v(step('neutral', 12)),
      },
    },

    /** Popovers, menus, dialogs: the highest level. */
    overlay: {
      DEFAULT: mode('{colors.white}', step('neutral', 6)),
      foreground: v(step('neutral', 12)),
    },

    /** Secondary text. Meets 4.5:1 on every surface. */
    muted: v(step('neutral', 11)),
    /** Links: 4.5:1 on every surface, including the tinted panel. */
    link:
      contrast === 'AA'
        ? mode(
            darkenForContrast(
              scales.accent.light[10],
              defaultScales.neutral.light[3],
              4.6,
            ),
            scales.accent.dark[10],
          )
        : v(step('accent', 11)),

    /** Edges of containers and controls (translucent, so they sit on any surface). */
    stroke: {
      DEFAULT: v(step('neutral', 'a5')),
      /** Interactive boundaries. */
      secondary: v(step('neutral', 'a7')),
      /** Faint edges. */
      tertiary: v(step('neutral', 'a4')),
    },
    separator: v(step('neutral', 'a4')),
    /** Focus ring: 3:1 on every surface (adjusted solid light, step 9 dark). */
    focus: mode('{colors.fill.accent}', step('accent', 9)),
    backdrop: mode('oklch(0 0 0 / 0.4)', 'oklch(0 0 0 / 0.6)'),

    field: {
      background: mode('{colors.white}', step('neutral', 'a3')),
      foreground: v(step('neutral', 12)),
      placeholder: v(step('neutral', 11)),
      border: {
        // AA: 3:1 against every surface (dark surfaces sit higher on the scale).
        DEFAULT:
          contrast === 'AA'
            ? mode(step('neutral', 9), step('neutral', 10))
            : v(step('neutral', 8)),
        hover:
          contrast === 'AA'
            ? mode(step('neutral', 10), step('neutral', 11))
            : v(step('neutral', 9)),
        /** Focus ring: 3:1 on every surface (adjusted solid light, step 9 dark). */
        focus: mode('{colors.fill.accent}', step('accent', 9)),
      },
    },
  };
};

export const colorRoles = createColorTokens();

/**
 * Colour roles for Themes that still define 50–950 ramps (personalities,
 * `createTheme`): bridge the ramp onto the accent steps and point the solid,
 * soft-text, link and focus roles at those steps so the Theme's brand colour
 * reaches every role. Contrast for these Themes is re-validated in BEN-143.
 */
export const bridgedAccentTokens = (ramp = 'primary') =>
  scopeToColorMode({
    accent: rampScaleTokens(ramp),
    fill: {
      accent: {
        DEFAULT: v(step('accent', 9)),
        hover: v(step('accent', 10)),
        active: v(step('accent', 11)),
        soft: { foreground: v(step('accent', 11)) },
      },
    },
    link: v(step('accent', 11)),
    focus: v(step('accent', 9)),
  });
