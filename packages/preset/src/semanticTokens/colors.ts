import { defineSemanticTokens } from '@pandacss/dev';
import { danger, info, neutral, primary, success, warning } from './tones';
import { aliasScaleTokens, colorRoles } from './color-roles';
import { scopeToColorMode } from '../utils/scope-to-color-mode';
import { createColorScale } from '../utils/create-color-scale';

/** Reference canonical role leaves, flattening DEFAULT to its containing path. */
const aliasRole = <T extends object>(tokens: T, path: string): T =>
  Object.fromEntries(
    Object.entries(tokens).map(([key, token]) => {
      const tokenPath = key === 'DEFAULT' ? path : `${path}.${key}`;
      return [
        key,
        'value' in token
          ? { value: `{colors.${tokenPath}}` }
          : aliasRole(token, tokenPath),
      ];
    }),
  ) as T;

/** Preserve a tone's ramp while routing its role trees to canonical values. */
const aliasTone = (name: string, tone: typeof primary) => ({
  ...tone,
  ...Object.fromEntries(
    (['fill', 'text', 'stroke', 'icon'] as const).map((role) => [
      role,
      aliasRole(tone[role], name === 'neutral' ? role : `${role}.${name}`),
    ]),
  ),
});

const roleTokens = defineSemanticTokens.colors({
  // Canonical roles and the twelve-step scales they read (color-roles.ts).
  ...colorRoles,
  // Legacy surface names, kept until recipes move to the roles above.
  bg: {
    DEFAULT: { value: '{colors.background}' },
    page: { value: '{colors.background}' },
    raised: { value: '{colors.surface}' },
    overlay: { value: '{colors.overlay}' },
    sunken: { value: '{colors.surface.tertiary}' },
    alternate: { value: '{colors.surface.secondary}' },
    weak: { value: '{colors.surface.secondary}' },
    inverse: { value: '{colors.background.inverse}' },
  },
  // Legacy fill/stroke keys share the canonical trees; canonical keys win.
  fill: {
    ...neutral.fill,
    primary: primary.fill,
    white: {
      value: '{colors.white}',
    },
    yellow: {
      value: '{colors.yellow.500}',
    },
    ...colorRoles.fill,
    danger: { ...danger.fill, ...colorRoles.fill.danger },
    warning: { ...warning.fill, ...colorRoles.fill.warning },
    success: { ...success.fill, ...colorRoles.fill.success },
    info: { ...info.fill, ...colorRoles.fill.info },
  },
  text: {
    ...neutral.text,
    primary: primary.text,
    danger: danger.text,
    warning: warning.text,
    success: success.text,
    info: info.text,
  },
  stroke: {
    ...neutral.stroke,
    primary: primary.stroke,
    danger: danger.stroke,
    warning: warning.stroke,
    success: success.stroke,
    info: info.stroke,
    // Canonical name for the brand edge; `stroke.primary` is the legacy one.
    accent: aliasRole(primary.stroke, 'stroke.primary'),
    ...colorRoles.stroke,
  },
  icon: {
    ...neutral.icon,
    primary: primary.icon,
    danger: danger.icon,
    warning: warning.icon,
    success: success.icon,
    info: info.icon,
  },
  neutral: { ...aliasTone('neutral', neutral), ...colorRoles.neutral },
  // Legacy brand name: `primary` steps follow `accent`.
  primary: {
    ...aliasTone('primary', primary),
    ...aliasScaleTokens('accent'),
    DEFAULT: { value: '{colors.fill.accent}' },
    hover: { value: '{colors.fill.accent.hover}' },
    active: { value: '{colors.fill.accent.active}' },
    foreground: { value: '{colors.fill.accent.foreground}' },
    soft: {
      DEFAULT: { value: '{colors.fill.accent.soft}' },
      hover: { value: '{colors.fill.accent.soft.hover}' },
      active: { value: '{colors.fill.accent.soft.active}' },
      foreground: { value: '{colors.fill.accent.soft.foreground}' },
    },
  },
  danger: { ...aliasTone('danger', danger), ...colorRoles.danger },
  warning: { ...aliasTone('warning', warning), ...colorRoles.warning },
  success: { ...aliasTone('success', success), ...colorRoles.success },
  info: { ...aliasTone('info', info), ...colorRoles.info },
  // Legacy `error` palette (createTheme's errorColor), kept on the default
  // Theme so `data-panda-theme="default"` still resets it.
  error: {
    ...createColorScale('danger', '500'),
    DEFAULT: { value: '{colors.fill.danger}' },
  },
  shadow: {
    value: '{colors.neutral.a5}',
  },
  input: {
    fill: {
      value: '{colors.field.background}',
    },
    stroke: {
      value: '{colors.field.border}',
    },
  },
  divider: {
    stroke: {
      value: '{colors.separator}',
    },
  },
});

export const colors = scopeToColorMode(roleTokens);
