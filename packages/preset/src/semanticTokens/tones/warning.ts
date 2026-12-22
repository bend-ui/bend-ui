import { defineTone } from '../../utils/define-tone';

export const warning = defineTone('warning', {
  scale: 'yellow',
  // Amber step 9 is light in both modes, so text on it stays dark.
  solidForeground: '{colors.fill.warning.foreground}',
});
