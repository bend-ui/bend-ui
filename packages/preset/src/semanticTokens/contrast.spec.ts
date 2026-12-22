import { describe, expect, it } from 'vitest';
import { colors } from './colors';
import {
  composite,
  contrastRatio,
  parseColor,
  type Rgba,
} from '../utils/color-math';

/**
 * Computed WCAG 2 contrast for the default theme (BEN-83). Every text role must
 * reach 4.5:1 on every surface it can sit on, and boundaries the user needs to
 * find a control (field border, focus ring, checked border) must reach 3:1.
 * Run in both modes. Fields are expected inside cards or on the canvas; on the
 * tinted panel use a card.
 */

type Mode = 'light' | 'dark';
type Node = { value?: unknown; [key: string]: unknown };

const literals: Record<string, string> = {
  white: '#ffffff',
  black: '#000000',
};

const lookup = (path: string): Node => {
  let node = colors as unknown as Node;
  for (const key of path.split('.')) {
    const next = node[key] as Node | undefined;
    if (!next) throw new Error(`Unknown colour token: ${path}`);
    node = next;
  }
  if (!('value' in node)) node = node['DEFAULT'] as Node;
  if (!node) throw new Error(`Colour token has no value: ${path}`);
  return node;
};

const resolve = (path: string, mode: Mode, depth = 0): string => {
  if (literals[path]) return literals[path];
  if (depth > 20) throw new Error(`Reference cycle at ${path}`);
  const raw = lookup(path).value as string | Record<string, string>;
  const value =
    typeof raw === 'string'
      ? raw
      : mode === 'dark'
        ? (raw['_dark'] ?? raw['base'])
        : (raw['_light'] ?? raw['base']);
  const ref = value.match(/^\{colors\.(.+)\}$/);
  return ref ? resolve(ref[1], mode, depth + 1) : value;
};

/** A background as painted: translucent layers composited onto `under`. */
const paint = (path: string, mode: Mode, under?: Rgba): Rgba => {
  const color = parseColor(resolve(path, mode));
  if (color[3] >= 1) return color;
  return composite(color, under ?? paint('surface', mode));
};

const surfaces = [
  'background',
  'surface',
  'surface.secondary',
  'surface.tertiary',
  'overlay',
];
const solidTones = ['accent', 'danger', 'warning', 'success', 'info'].map(
  (tone) => `fill.${tone}`,
);

const cases: Array<{ fg: string; bg: string; min: number; on?: string }> = [
  ...surfaces.flatMap((bg) =>
    ['foreground', 'muted', 'text', 'text.weak'].map((fg) => ({
      fg,
      bg,
      min: 4.5,
    })),
  ),
  ...surfaces.map((bg) => ({ fg: 'link', bg, min: 4.5 })),
  ...surfaces.map((bg) => ({ fg: 'focus', bg, min: 3 })),
  ...['background', 'surface'].flatMap((bg) =>
    ['text.danger', 'text.primary', 'text.success', 'text.info'].map((fg) => ({
      fg,
      bg,
      min: 4.5,
    })),
  ),
  // Field borders and legacy control boundaries: input, checkbox and switch
  // borders (stroke.focus), checked and focused borders (stroke.primary).
  ...surfaces.flatMap((bg) =>
    ['field.border', 'field.border.hover', 'stroke.focus'].map((fg) => ({
      fg,
      bg,
      min: 3,
    })),
  ),
  ...['background', 'surface'].flatMap((bg) =>
    ['stroke.primary', 'stroke.danger.strong'].map((fg) => ({
      fg,
      bg,
      min: 3,
    })),
  ),
  { fg: 'text.weak', bg: 'bg.alternate', min: 4.5 },
  { fg: 'text.primary.inverse.strong', bg: 'fill.primary', min: 4.5 },
  { fg: 'text.primary.inverse.strong', bg: 'fill.primary.hover', min: 4.5 },
  ...solidTones.flatMap((tone) =>
    ['', '.hover', '.active'].map((state) => ({
      fg: `${tone}.foreground`,
      bg: `${tone}${state}`,
      min: 4.5,
    })),
  ),
  ...solidTones.flatMap((tone) =>
    ['soft', 'soft.hover', 'soft.active'].flatMap((state) =>
      surfaces.map((on) => ({
        fg: `${tone}.soft.foreground`,
        bg: `${tone}.${state}`,
        on,
        min: 4.5,
      })),
    ),
  ),
  { fg: 'fill.foreground', bg: 'fill', on: 'surface', min: 4.5 },
  {
    fg: 'fill.soft.foreground',
    bg: 'fill.soft',
    on: 'surface',
    min: 4.5,
  },
  { fg: 'background.inverse.foreground', bg: 'background.inverse', min: 4.5 },
  { fg: 'field.foreground', bg: 'field.background', on: 'surface', min: 4.5 },
  { fg: 'field.placeholder', bg: 'field.background', on: 'surface', min: 4.5 },
];

describe.each<Mode>(['light', 'dark'])(
  'default theme contrast, %s mode',
  (mode) => {
    it.each(cases)('$fg on $bg ≥ $min:1', ({ fg, bg, min, on }) => {
      const background = paint(bg, mode, on ? paint(on, mode) : undefined);
      const ratio = contrastRatio(resolve(fg, mode), background);
      expect(Number(ratio.toFixed(2))).toBeGreaterThanOrEqual(min);
    });

    it('separates the surface levels from the canvas', () => {
      const canvas = paint('background', mode);
      for (const level of ['surface', 'surface.secondary', 'overlay']) {
        expect(contrastRatio(paint(level, mode), canvas)).toBeGreaterThan(1.04);
      }
    });
  },
);

describe('interaction order', () => {
  it.each<Mode>(['light', 'dark'])(
    'moves solid hover and pressed away from the foreground (%s)',
    (mode) => {
      for (const tone of solidTones) {
        const fg = resolve(`${tone}.foreground`, mode);
        const [rest, hover, active] = ['', '.hover', '.active'].map((s) =>
          contrastRatio(fg, paint(`${tone}${s}`, mode)),
        );
        // Contrast with the foreground grows on hover and press, for light
        // and dark foregrounds alike.
        const order = 1;
        expect(Math.sign(hover - rest)).toBe(order);
        expect(Math.sign(active - hover)).toBe(order);
      }
    },
  );
});
