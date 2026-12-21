import { defineLayerStyles } from '@pandacss/dev';

/**
 * One layer-style family for surfaces. Each level pairs a background with its
 * foreground, border and shadow, so a container needs a single
 * `layerStyle` to sit correctly in light and dark mode.
 *
 * Nesting follows the reference look: a tinted `surface.secondary` panel
 * holds white `surface` cards (inset card on a tinted panel).
 */
export const layerStyles = defineLayerStyles({
  surface: {
    DEFAULT: {
      description:
        'Card or inset content: white in light mode, one step up in dark',
      value: {
        backgroundColor: 'surface',
        color: 'surface.foreground',
        boxShadow: 'surface',
      },
    },
    secondary: {
      description: 'Tinted panel that holds inset surfaces',
      value: {
        backgroundColor: 'surface.secondary',
        color: 'surface.secondary.foreground',
      },
    },
    tertiary: {
      description: 'Inset well inside a surface',
      value: {
        backgroundColor: 'surface.tertiary',
        color: 'surface.tertiary.foreground',
      },
    },
    raised: {
      description: 'Legacy name for surface',
      value: {
        backgroundColor: 'surface',
        color: 'surface.foreground',
        boxShadow: 'surface',
        borderRadius: 'md',
      },
    },
    overlay: {
      description: 'Popover, menu or dialog',
      value: {
        backgroundColor: 'overlay',
        color: 'overlay.foreground',
        boxShadow: 'overlay',
        borderRadius: 'md',
      },
    },
    sunken: {
      description: 'Legacy name for surface.tertiary',
      value: {
        backgroundColor: 'surface.tertiary',
        color: 'surface.tertiary.foreground',
      },
    },
  },
  /** Quiet, tactile control: surface colour, hairline ring, soft drop. */
  tactile: {
    value: {
      backgroundColor: 'surface',
      color: 'surface.foreground',
      boxShadow: 'tactile',
    },
  },
  focus: {
    DEFAULT: {
      value: {
        boxShadow: 'focusRing',
        outlineOffset: '2px',
        outlineWidth: '4px',
        outlineStyle: 'solid',
        outlineColor: 'focus/32',
      },
    },
  },
  // Legacy names, kept until recipes move to the `surface.*` family.
  container: {
    value: {
      backgroundColor: 'surface.secondary',
    },
  },
  raised: {
    value: {
      backgroundColor: 'surface',
      boxShadow: 'surface',
    },
  },
  overlay: {
    value: {
      backgroundColor: 'overlay',
      boxShadow: 'overlay',
    },
  },
  panel: {
    value: {
      backgroundColor: 'surface',
      border: 'weak',
    },
  },
});
