import { type ThemeVariant } from '@pandacss/types';
import { ColorRamp, createColorScale } from '../utils/create-color-scale';
import { createNeutralScale } from '../utils/create-neutral-scale';
import { rampScaleTokens } from '../utils/create-scale';
import {
  bridgedAccentTokens,
  bridgedToneTokens,
  type Tokens,
} from '../semanticTokens/color-roles';
import { colors } from '../semanticTokens/colors';
import {
  createOklchRamp,
  type OklchRampOptions,
} from '../utils/create-oklch-ramp';

export interface NeutralTintOptions {
  /** Omit to derive the neutral hue from the primary hue. */
  hue?: number;
  /** Neutral chroma ceiling (0–0.04), default 0.012. */
  chroma?: number;
}

export interface GeneratedColorsOptions {
  primary: OklchRampOptions;
  neutralTint?: NeutralTintOptions;
}

export interface ThemeOptions {
  /** Opt into generated colors; named-palette defaults remain unchanged. */
  generatedColors?: GeneratedColorsOptions;
  primaryColor?: string;
  neutralColor?: string;
  successColor?: string;
  warningColor?: string;
  errorColor?: string;
  infoColor?: string;
  defaultPrimaryColor?: ColorRamp;
  defaultNeutralColor?: ColorRamp;
  defaultSuccessColor?: ColorRamp;
  defaultWarningColor?: ColorRamp;
  defaultErrorColor?: ColorRamp;
  defaultInfoColor?: ColorRamp;
}

/** Build a scoped Theme, rebinding danger roles where its palette is selected. */
export const createTheme = (options: ThemeOptions = {}): ThemeVariant => {
  const {
    generatedColors,
    primaryColor = 'indigo',
    neutralColor = 'dove-gray',
    successColor = 'green',
    warningColor = 'yellow',
    errorColor = 'red',
    infoColor = 'blue',
    defaultPrimaryColor = '500',
    defaultNeutralColor = '500',
    defaultSuccessColor = '500',
    defaultWarningColor = '500',
    defaultErrorColor = '500',
    defaultInfoColor = '500',
  } = options;

  let generatedPrimary;
  let generatedNeutral;
  if (generatedColors) {
    const { primary, neutralTint = {} } = generatedColors;
    const neutralChroma = neutralTint.chroma ?? 0.012;
    if (
      !Number.isFinite(neutralChroma) ||
      neutralChroma < 0 ||
      neutralChroma > 0.04
    ) {
      throw new RangeError('neutralTint.chroma must be between 0 and 0.04');
    }
    generatedPrimary = createOklchRamp(primary);
    const neutralRamp = createOklchRamp({
      hue: neutralTint.hue ?? primary.hue,
      chroma: neutralChroma,
    });
    generatedNeutral = createNeutralScale(neutralRamp, defaultNeutralColor);
  }

  // Status roles follow this Theme's palettes. Their legacy role trees are
  // redeclared too, because references resolve where they are declared.
  const statusTones = ['danger', 'success', 'warning', 'info'] as const;
  const roleTree = (role: 'fill' | 'text' | 'stroke' | 'icon') =>
    colors[role] as unknown as Record<string, Tokens>;
  const statusFill = Object.fromEntries(
    statusTones.map((tone) => {
      const bridged = bridgedToneTokens(tone).fill[tone];
      const base = roleTree('fill')[tone];
      return [
        tone,
        {
          ...base,
          ...bridged,
          soft: { ...(base['soft'] as Tokens), ...(bridged['soft'] as Tokens) },
        },
      ];
    }),
  );
  const statusRoles = (role: 'text' | 'stroke' | 'icon') =>
    Object.fromEntries(statusTones.map((tone) => [tone, roleTree(role)[tone]]));
  const statusPalette = (
    tone: (typeof statusTones)[number],
    color: string,
    shade: ColorRamp,
  ) => ({
    ...(colors[tone] as unknown as Tokens),
    ...createColorScale(color, shade),
    ...bridgedToneTokens(tone)[tone],
  });

  const theme = {
    semanticTokens: {
      colors: {
        primary: generatedPrimary
          ? {
              DEFAULT: { value: `{colors.primary.${defaultPrimaryColor}}` },
              ...generatedPrimary,
            }
          : createColorScale(primaryColor, defaultPrimaryColor),
        success: statusPalette('success', successColor, defaultSuccessColor),
        warning: statusPalette('warning', warningColor, defaultWarningColor),
        // CSS custom-property references resolve at their declaration scope.
        // Redeclare both role directions beside this Theme's palette so nested
        // Theme boundaries do not inherit values resolved against a parent.
        danger: statusPalette('danger', errorColor, defaultErrorColor),
        // Bridge this Theme's 50–950 ramps onto the twelve-step roles (BEN-143).
        ...bridgedAccentTokens(),
        fill: { ...bridgedAccentTokens().fill, ...statusFill },
        text: statusRoles('text'),
        stroke: statusRoles('stroke'),
        icon: statusRoles('icon'),
        // Retain the legacy ramp while danger owns the status palette.
        error: {
          ...createColorScale('danger', defaultErrorColor),
          DEFAULT: { value: '{colors.fill.danger}' },
        },
        info: statusPalette('info', infoColor, defaultInfoColor),
        neutral: {
          ...(generatedNeutral ??
            createNeutralScale(neutralColor, defaultNeutralColor)),
          ...rampScaleTokens('neutral'),
        },
      },
    },
  };

  return theme;
};
