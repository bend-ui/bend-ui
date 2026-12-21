import { defineSemanticTokens } from '@pandacss/dev';
import { danger, info, neutral, primary, success, warning } from './tones';
import { aliasScaleTokens, colorRoles } from './color-roles';
import { scopeToColorMode } from '../utils/scope-to-color-mode';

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
  // HeroUI-style roles and the twelve-step scales they read (color-roles.ts).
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
  fill: {
    ...neutral.fill,
    primary: primary.fill,
    danger: danger.fill,
    warning: warning.fill,
    success: success.fill,
    info: info.fill,
    white: {
      value: '{colors.white}',
    },
    yellow: {
      value: '{colors.yellow.500}',
    },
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
    DEFAULT: { value: '{colors.accent}' },
    hover: { value: '{colors.accent.hover}' },
    active: { value: '{colors.accent.active}' },
    foreground: { value: '{colors.accent.foreground}' },
    soft: {
      DEFAULT: { value: '{colors.accent.soft}' },
      hover: { value: '{colors.accent.soft.hover}' },
      active: { value: '{colors.accent.soft.active}' },
      foreground: { value: '{colors.accent.soft.foreground}' },
    },
  },
  danger: { ...aliasTone('danger', danger), ...colorRoles.danger },
  warning: { ...aliasTone('warning', warning), ...colorRoles.warning },
  success: { ...aliasTone('success', success), ...colorRoles.success },
  info: { ...aliasTone('info', info), ...colorRoles.info },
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
