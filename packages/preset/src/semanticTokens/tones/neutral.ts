import { defineTone } from '../../utils/define-tone';

export const neutral = defineTone('neutral', {
  scale: 'gray',
  // Text on the neutral "solid" and on `bg.inverse` (step 12) flips with the
  // colour mode: step 1 is near-white in light mode and near-black in dark.
  solidForeground: '{colors.neutral.1}',
  overrides: {
    fill: {
      // Quiet neutral controls: translucent, so they read on any surface.
      DEFAULT: { value: '{colors.neutral.a3}' },
      hover: { value: '{colors.neutral.a4}' },
      active: { value: '{colors.neutral.a5}' },
      disabled: { value: '{colors.neutral.a3}' },
    },
    stroke: {
      DEFAULT: { value: '{colors.neutral.7}' },
      // Recipes use stroke.focus as the resting border of inputs, checkboxes
      // and switches, so it follows the field border (3:1).
      focus: { value: '{colors.field.border}' },
      strong: { value: '{colors.field.border.hover}' },
    },
  },
});
