import { defineSemanticTokens } from '@pandacss/dev';
import { scopeToColorMode } from '../utils/scope-to-color-mode';

/**
 * Elevation shadows, built from translucent black so they tint whatever sits
 * underneath (no grey halo). Dark mode separates surfaces by lightness, so its
 * shadows swap most of the drop for a 1px top highlight and a hairline ring.
 *
 * `surface`, `overlay` and `field` follow HeroUI's names; `raised` is the
 * legacy name for `surface`.
 */
const black = (alpha: number) => `oklch(0 0 0 / ${alpha})`;
const white = (alpha: number) => `oklch(1 0 0 / ${alpha})`;

const surface = {
  base: [`0 0 0 1px ${black(0.05)}`, `0 1px 2px ${black(0.05)}`].join(', '),
  _dark: [
    `inset 0 1px 0 ${white(0.05)}`,
    `0 0 0 1px ${white(0.06)}`,
    `0 1px 2px ${black(0.4)}`,
  ].join(', '),
};

const overlay = {
  base: [
    `0 0 0 1px ${black(0.06)}`,
    `0 4px 8px -4px ${black(0.08)}`,
    `0 16px 32px -8px ${black(0.12)}`,
  ].join(', '),
  _dark: [
    `inset 0 1px 0 ${white(0.08)}`,
    `0 0 0 1px ${white(0.08)}`,
    `0 16px 32px -8px ${black(0.6)}`,
  ].join(', '),
};

export const shadows = scopeToColorMode(
  defineSemanticTokens.shadows({
    base: { value: '0 0 0 1px {colors.shadow}' },
    focusRing: { value: '0 0 0 2px {colors.focus}' },
    surface: { value: surface },
    overlay: { value: overlay },
    /** Form fields: a soft lift that keeps the border crisp. */
    field: {
      value: {
        base: `0 1px 2px ${black(0.04)}`,
        _dark: `inset 0 1px 0 ${white(0.04)}`,
      },
    },
    /** Top-edge inner highlight for tactile controls and solid buttons. */
    highlight: {
      value: {
        base: `inset 0 1px 0 ${white(0.2)}`,
        _dark: `inset 0 1px 0 ${white(0.1)}`,
      },
    },
    /** Quiet secondary controls: hairline ring, soft drop, inner highlight. */
    tactile: {
      value: {
        base: [
          `0 0 0 1px ${black(0.08)}`,
          `0 1px 2px ${black(0.06)}`,
          `inset 0 -1px 0 ${black(0.03)}`,
        ].join(', '),
        _dark: [
          `0 0 0 1px ${white(0.08)}`,
          `inset 0 1px 0 ${white(0.06)}`,
          `0 1px 2px ${black(0.4)}`,
        ].join(', '),
      },
    },
    interaction: {
      neutral: {
        DEFAULT: { value: `inset 0 1px 3px -1px {colors.neutral.a6}` },
      },
      primary: {
        DEFAULT: { value: `inset 0 1px 3px -1px {colors.accent.a6}` },
      },
      danger: {
        DEFAULT: { value: `inset 0 1px 3px -1px {colors.danger.a6}` },
      },
    },
    raised: { value: surface },
  }),
);
