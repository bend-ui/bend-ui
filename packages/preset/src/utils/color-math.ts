/**
 * Small colour helpers for build-time token maths and contrast tests:
 * hex ⇄ OKLCH conversion and WCAG 2 contrast. sRGB only.
 */

export type Rgba = [r: number, g: number, b: number, a: number];

const toLinear = (v: number) =>
  v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
const toGamma = (v: number) =>
  v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055;

/** Parse `#rgb`, `#rrggbb`, `#rrggbbaa` or `oklch(l c h[ / a])`. */
export const parseColor = (input: string): Rgba => {
  const value = input.trim().toLowerCase();
  if (value.startsWith('#')) {
    let hex = value.slice(1);
    if (hex.length === 3) hex = [...hex].map((c) => c + c).join('');
    const n = (i: number) => parseInt(hex.slice(i, i + 2), 16) / 255;
    return [n(0), n(2), n(4), hex.length === 8 ? n(6) : 1];
  }
  const match = value.match(/^oklch\(([^)]+)\)$/);
  if (match) {
    const [lch, alpha] = match[1].split('/');
    const [l, c, h] = lch.trim().split(/\s+/).map(parseFloat);
    const lightness = lch.includes('%') ? l / 100 : l;
    const [r, g, b] = oklchToRgb(lightness, c, h);
    return [r, g, b, alpha === undefined ? 1 : parseFloat(alpha)];
  }
  if (value === 'white') return [1, 1, 1, 1];
  if (value === 'black') return [0, 0, 0, 1];
  throw new Error(`Unsupported colour: ${input}`);
};

/** OKLCH to gamma-encoded sRGB channels (0–1), clamped. */
export const oklchToRgb = (l: number, c: number, h: number) => {
  const angle = (h * Math.PI) / 180;
  const a = c * Math.cos(angle);
  const b = c * Math.sin(angle);
  const l_ = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m_ = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s_ = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_,
    -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_,
    -0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_,
  ].map((v) => Math.min(1, Math.max(0, toGamma(v)))) as [
    number,
    number,
    number,
  ];
};

/** Gamma-encoded sRGB channels to OKLCH. */
export const rgbToOklch = ([r, g, b]: Rgba | [number, number, number]) => {
  const [lr, lg, lb] = [r, g, b].map(toLinear);
  const l = Math.cbrt(
    0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb,
  );
  const m = Math.cbrt(
    0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb,
  );
  const s = Math.cbrt(
    0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb,
  );
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return {
    l: L,
    c: Math.hypot(A, B),
    h: ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360,
  };
};

export const formatOklch = (l: number, c: number, h: number) =>
  `oklch(${+l.toFixed(3)} ${+c.toFixed(3)} ${+h.toFixed(1)})`;

/** Composite a translucent colour over an opaque backdrop. */
export const composite = (top: Rgba, under: Rgba): Rgba => {
  const a = top[3];
  return [
    top[0] * a + under[0] * (1 - a),
    top[1] * a + under[1] * (1 - a),
    top[2] * a + under[2] * (1 - a),
    1,
  ];
};

const luminance = ([r, g, b]: Rgba) => {
  const [lr, lg, lb] = [r, g, b].map(toLinear);
  return 0.2126 * lr + 0.7152 * lg + 0.0722 * lb;
};

/** WCAG 2 contrast ratio. Translucent foregrounds are composited first. */
export const contrastRatio = (
  foreground: string | Rgba,
  background: string | Rgba,
) => {
  const bg =
    typeof background === 'string' ? parseColor(background) : background;
  const fgRaw =
    typeof foreground === 'string' ? parseColor(foreground) : foreground;
  const fg = fgRaw[3] < 1 ? composite(fgRaw, bg) : fgRaw;
  const [hi, lo] = [luminance(fg), luminance(bg)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

export const toHex = ([r, g, b]: Rgba | [number, number, number]) =>
  '#' +
  [r, g, b]
    .map((v) =>
      Math.round(Math.min(1, Math.max(0, v)) * 255)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('');

/**
 * Shift a colour's OKLCH lightness by `delta`, keeping hue and chroma
 * (clamped to sRGB). Returns hex.
 */
export const shiftLightness = (color: string, delta: number) => {
  const { l, c, h } = rgbToOklch(parseColor(color));
  return toHex(oklchToRgb(Math.min(1, Math.max(0, l + delta)), c, h));
};

/**
 * Darken (or with `direction` 1, lighten) a colour in OKLCH, keeping hue and chroma, until `foreground` on it
 * reaches `minimum` contrast. Returns hex; unchanged colours come back as is.
 */
export const darkenForContrast = (
  color: string,
  foreground: string,
  minimum = 4.5,
  direction: -1 | 1 = -1,
) => {
  if (contrastRatio(foreground, color) >= minimum) return color;
  let delta = 0;
  let candidate = color;
  while (Math.abs(delta) < 1) {
    delta += 0.005 * direction;
    candidate = shiftLightness(color, delta);
    if (contrastRatio(foreground, candidate) >= minimum) break;
  }
  return candidate;
};
