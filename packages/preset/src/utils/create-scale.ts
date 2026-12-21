/**
 * Twelve-step colour scales: one scale per hue, a designed light and dark
 * version, each step with one job (see `tokens/scales.ts`).
 */

export const scaleSteps = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;

export type ScaleStep = (typeof scaleSteps)[number];

type Twelve = readonly [
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string,
];

export interface ColorScale {
  light: Twelve | readonly string[];
  dark: Twelve | readonly string[];
  /** Translucent steps. Optional: solid steps are used where missing. */
  lightAlpha?: Twelve | readonly string[];
  darkAlpha?: Twelve | readonly string[];
}

export interface CreateScaleOptions {
  /** OKLCH hue angle in degrees. */
  hue: number;
  /**
   * Peak chroma at step 9 (0–0.37). Defaults to 0.19, the accent default's.
   * Below 0.04 the scale uses the neutral lightness curve.
   */
  chroma?: number;
}

// OKLCH lightness and chroma of the default accent (Radix blue) and neutral
// (Radix gray) scales. Generated scales follow these curves at another hue,
// so they keep the same step roles and contrast relationships.
const accentCurve = {
  light: {
    l: [
      0.993, 0.982, 0.96, 0.938, 0.905, 0.863, 0.81, 0.734, 0.649, 0.622, 0.556,
      0.324,
    ],
    c: [
      0.003, 0.009, 0.02, 0.035, 0.051, 0.068, 0.089, 0.121, 0.193, 0.183,
      0.162, 0.096,
    ],
  },
  dark: {
    l: [
      0.194, 0.213, 0.274, 0.32, 0.367, 0.416, 0.474, 0.541, 0.649, 0.688,
      0.764, 0.907,
    ],
    c: [
      0.025, 0.03, 0.066, 0.097, 0.106, 0.113, 0.122, 0.14, 0.193, 0.169, 0.126,
      0.051,
    ],
  },
};

const neutralCurve = {
  light: [
    0.991, 0.982, 0.955, 0.931, 0.907, 0.885, 0.851, 0.792, 0.643, 0.61, 0.503,
    0.244,
  ],
  dark: [
    0.178, 0.213, 0.252, 0.285, 0.313, 0.348, 0.402, 0.489, 0.538, 0.583, 0.77,
    0.949,
  ],
};

const PEAK = 0.193;

// OKLab -> linear sRGB, from the CSS Color 4 sample transforms.
const inSrgb = (lightness: number, chroma: number, hue: number) => {
  const angle = (hue * Math.PI) / 180;
  const a = chroma * Math.cos(angle);
  const b = chroma * Math.sin(angle);
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ].every((channel) => channel >= -1e-4 && channel <= 1 + 1e-4);
};

const toGamut = (lightness: number, chroma: number, hue: number) => {
  let c = chroma;
  while (c > 0 && !inSrgb(lightness, c, hue)) c -= 0.002;
  return Math.max(c, 0);
};

const fmt = (l: number, c: number, h: number) =>
  `oklch(${+l.toFixed(3)} ${+c.toFixed(3)} ${+h.toFixed(1)})`;

/**
 * Generate a light and dark twelve-step scale for any hue, following the
 * default scales' lightness curve so step roles and contrast stay comparable.
 * Run the contrast test after swapping a scale: some hues (yellow, lime) need
 * dark text on step 9.
 */
export const createScale = ({
  hue,
  chroma = PEAK,
}: CreateScaleOptions): ColorScale => {
  if (!Number.isFinite(hue)) throw new RangeError('hue must be finite');
  if (!Number.isFinite(chroma) || chroma < 0 || chroma > 0.37) {
    throw new RangeError('chroma must be between 0 and 0.37');
  }
  const h = ((hue % 360) + 360) % 360;
  const ratio = chroma / PEAK;
  const neutral = chroma < 0.04;
  const build = (mode: 'light' | 'dark') =>
    scaleSteps.map((_, i) => {
      const l = neutral ? neutralCurve[mode][i] : accentCurve[mode].l[i];
      const c = neutral ? chroma : accentCurve[mode].c[i] * ratio;
      return fmt(l, toGamut(l, c, h), h);
    });
  return { light: build('light'), dark: build('dark') };
};

// Nearest eleven-shade ramp step for each scale step. Used to bridge Themes
// that still define 50–950 ramps (personalities, `createTheme`) onto the
// twelve-step roles until they are re-validated (BEN-143).
const rampForStep = [
  '50',
  '50',
  '100',
  '100',
  '200',
  '200',
  '300',
  '400',
  '500',
  '600',
  '700',
  '900',
] as const;

/** Scale-step tokens (`1`–`12`, `a1`–`a12`) that alias a Theme's 50–950 ramp. */
export const rampScaleTokens = (tone: string) =>
  Object.fromEntries(
    scaleSteps.flatMap((n, i) => {
      const value = { value: `{colors.${tone}.${rampForStep[i]}}` };
      return [
        [String(n), value],
        [`a${n}`, value],
      ];
    }),
  );
