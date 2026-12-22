import { definePreset } from '@pandacss/dev';
import type { Preset } from '@pandacss/types';
import basePreset from '@bend-ui/preset-base';
import * as patterns from './patterns';
import { tokens } from './tokens';
import { semanticTokens } from './semanticTokens';
import { recipes, slotRecipes } from './recipes';
import { textStyles } from './textStyles';
import { layerStyles } from './layerStyles';
import { keyframes } from './keyframes';
import { globalCss } from './globalCss';
import { createTheme, personalityThemes } from './themes';
import { conditions } from './conditions';
import { colors } from './semanticTokens/colors';
import { shadows } from './semanticTokens/shadows';

const bendPreset = definePreset({
  name: 'bend-ui',
  presets: [basePreset],
  conditions: {
    extend: {
      ...conditions,
    },
  },
  patterns: {
    extend: patterns,
  },
  theme: {
    extend: {
      tokens,
      semanticTokens,
      recipes,
      slotRecipes,
      textStyles,
      layerStyles,
      keyframes,
    },
  },
  globalCss,
  themes: {
    // The Bend default: redeclares the root colour roles and shadows so a
    // nested `data-panda-theme="default"` resets a personality.
    default: { semanticTokens: { colors, shadows } },
    proton: createTheme({
      primaryColor: 'indigo',
      neutralColor: 'slate',
      defaultPrimaryColor: '500',
      defaultNeutralColor: '500',
    }),
    neutron: createTheme({
      primaryColor: 'amber',
      neutralColor: 'sand',
      defaultPrimaryColor: '500',
      defaultNeutralColor: '500',
    }),
    quark: createTheme({
      primaryColor: 'lime',
      neutralColor: 'olive',
      defaultPrimaryColor: '500',
      defaultNeutralColor: '500',
    }),
    ...personalityThemes,
  },
});

/**
 * Composes the Bend UI structural preset (`@bend-ui/preset-base`) with the design
 * preset into a single Panda preset. There is no `library` option: recipes style
 * against the canonical, library-agnostic state-attribute contract (ADR-0002), so
 * the same preset works for every adapter (Base UI, Ark UI, React Aria) and lets
 * them be mixed in one app.
 *
 * Pass `extend` to layer consumer overrides on top; Panda merges it last so it
 * wins over Bend's defaults without clobbering them.
 */
export const createBendPreset = (extend?: Preset): Preset =>
  extend
    ? definePreset({ name: 'bend-ui', presets: [bendPreset, extend] })
    : bendPreset;

export { conditions };
export { namedThemeColors, type NamedThemeColor } from './tokens/theme-colors';
export {
  personalityThemes,
  themePersonalities,
  themePersonalityCatalog,
  type ThemePersonality,
  type ThemePersonalityName,
} from './themes';

export {
  createTheme,
  type ThemeOptions,
  type GeneratedColorsOptions,
  type NeutralTintOptions,
} from './themes/create-theme';
export {
  createColorTokens,
  type ColorRoleOptions,
  type ColorScales,
} from './semanticTokens/color-roles';
export { createScale, type ColorScale } from './utils/create-scale';
export {
  createOklchRamp,
  type OklchRampOptions,
} from './utils/create-oklch-ramp';

export { atelierRecipeCollection } from './collections/atelier';
