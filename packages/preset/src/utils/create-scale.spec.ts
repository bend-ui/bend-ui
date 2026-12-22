import { describe, expect, it } from 'vitest';
import { createScale, rampScaleTokens } from './create-scale';
import { parseColor, rgbToOklch } from './color-math';
import { createColorTokens } from '../semanticTokens/color-roles';

const lightness = (values: readonly string[]) =>
  values.map((value) => rgbToOklch(parseColor(value)).l);

describe('createScale', () => {
  it('generates twelve light steps that darken and twelve dark steps that lighten', () => {
    const scale = createScale({ hue: 150 });
    expect(scale.light).toHaveLength(12);
    expect(scale.dark).toHaveLength(12);
    const light = lightness(scale.light);
    const dark = lightness(scale.dark);
    for (let i = 1; i < 12; i++) {
      if (i === 8) continue; // step 9 is the solid and may sit off the curve
      expect(light[i]).toBeLessThan(light[i - 1] + 0.01);
      expect(dark[i]).toBeGreaterThan(dark[i - 1] - 0.01);
    }
  });

  it('uses the neutral curve below 0.04 chroma', () => {
    const scale = createScale({ hue: 250, chroma: 0.01 });
    expect(scale.light[0]).toMatch(/^oklch\(0\.991 /);
  });

  it('rejects invalid input', () => {
    expect(() => createScale({ hue: Number.NaN })).toThrow(RangeError);
    expect(() => createScale({ hue: 10, chroma: 0.5 })).toThrow(RangeError);
  });

  it('feeds createColorTokens to re-colour every role', () => {
    const tokens = createColorTokens({
      scales: { accent: createScale({ hue: 150 }) },
    }) as unknown as Record<string, Record<string, { value: unknown }>>;
    expect(tokens['accent']['9'].value).toMatchObject({
      base: expect.stringMatching(/^oklch\(.* 150\)$/),
    });
  });
});

describe('rampScaleTokens', () => {
  it('bridges a 50–950 ramp onto steps and alpha steps', () => {
    const tokens = rampScaleTokens('primary');
    expect(tokens['9']).toEqual({ value: '{colors.primary.500}' });
    expect(tokens['12']).toEqual({ value: '{colors.primary.900}' });
    expect(tokens['a3']).toEqual({ value: '{colors.primary.100}' });
  });
});

describe('contrast modes', () => {
  it('keeps raw step 9 solids in visual mode', () => {
    const tokens = createColorTokens({
      contrast: 'visual',
    }) as unknown as Record<
      string,
      Record<string, Record<string, { value: unknown }>>
    >;
    expect(tokens['fill']['accent']['DEFAULT'].value).toBe('{colors.accent.9}');
  });
});
