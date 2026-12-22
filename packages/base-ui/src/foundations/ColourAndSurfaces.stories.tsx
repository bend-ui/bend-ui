import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { css, cx } from '@bend-ui/styled-system/css';

/**
 * Foundations: the colour roles and surface levels of the Bend default theme,
 * in light and dark side by side. The sheet sets the `default` Theme and each
 * pane its own colour mode, so it renders the same whatever the toolbar says.
 */
const meta: Meta = {
  title: 'Foundations/Colour and surfaces',
  parameters: { layout: 'fullscreen' },
};

export default meta;

type Story = StoryObj;

const steps = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;
const tones = ['accent', 'danger', 'warning', 'success'] as const;

const pane = css({
  bg: 'background',
  color: 'foreground',
  p: '8',
  display: 'flex',
  flexDirection: 'column',
  gap: '6',
  fontSize: 'sm',
  minWidth: '0',
});

const panel = css({
  layerStyle: 'surface.secondary',
  borderRadius: 'xl',
  p: '1',
  display: 'flex',
  flexDirection: 'column',
});

const panelHeader = css({
  px: '5',
  pt: '4',
  pb: '4',
  display: 'grid',
  gap: '2',
});

const card = css({
  layerStyle: 'surface',
  borderRadius: 'lg',
  display: 'grid',
  '& > * + *': { borderTopWidth: '1px', borderColor: 'separator' },
});

const cardSection = css({ px: '5', py: '4', display: 'grid', gap: '2' });

const title = css({ fontWeight: 'semibold', color: 'foreground' });
const muted = css({ color: 'muted' });

const buttonBase = css({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '1.5',
  h: '8',
  px: '3',
  borderRadius: 'md',
  fontWeight: 'medium',
  cursor: 'pointer',
  transition: 'background 120ms',
  width: 'fit-content',
});

const solidButton = cx(
  buttonBase,
  css({
    bg: 'fill.accent',
    color: 'fill.accent.foreground',
    boxShadow: 'highlight',
    _hover: { bg: 'fill.accent.hover' },
    _active: { bg: 'fill.accent.active' },
  }),
);

const tactileButton = cx(
  buttonBase,
  css({
    layerStyle: 'tactile',
    _hover: { bg: 'surface.hover' },
  }),
);

const defaultButton = cx(
  buttonBase,
  css({
    bg: 'fill',
    color: 'fill.foreground',
    _hover: { bg: 'fill.hover' },
    _active: { bg: 'fill.active' },
  }),
);

const softButton = cx(
  buttonBase,
  css({
    bg: 'fill.accent.soft',
    color: 'fill.accent.soft.foreground',
    _hover: { bg: 'fill.accent.soft.hover' },
  }),
);

const field = css({
  h: '8',
  px: '2.5',
  borderRadius: 'md',
  borderWidth: '1px',
  borderColor: 'field.border',
  bg: 'field.background',
  color: 'field.foreground',
  boxShadow: 'field',
  maxWidth: '72',
  _placeholder: { color: 'field.placeholder' },
  _hover: { borderColor: 'field.border.hover' },
  _focusVisible: {
    outline: '2px solid',
    outlineColor: 'focus',
    outlineOffset: '1px',
  },
});

const badge = css({
  display: 'inline-flex',
  justifySelf: 'start',
  width: 'fit-content',
  alignItems: 'center',
  px: '1.5',
  h: '5',
  borderRadius: 'sm',
  fontSize: 'xs',
  fontWeight: 'medium',
});

const badgeTone = {
  accent: css({ bg: 'fill.accent.soft', color: 'fill.accent.soft.foreground' }),
  danger: css({ bg: 'fill.danger.soft', color: 'fill.danger.soft.foreground' }),
  warning: css({
    bg: 'fill.warning.soft',
    color: 'fill.warning.soft.foreground',
  }),
  success: css({
    bg: 'fill.success.soft',
    color: 'fill.success.soft.foreground',
  }),
};

const solidTone = {
  accent: css({ bg: 'fill.accent', color: 'fill.accent.foreground' }),
  danger: css({ bg: 'fill.danger', color: 'fill.danger.foreground' }),
  warning: css({ bg: 'fill.warning', color: 'fill.warning.foreground' }),
  success: css({ bg: 'fill.success', color: 'fill.success.foreground' }),
};

const swatchRow = css({
  display: 'grid',
  gridTemplateColumns: 'repeat(12, 1fr)',
  gap: '1',
});
const swatch = css({ h: '6', borderRadius: 'sm' });
const swatchColors = {
  neutral: [
    css({ bg: 'neutral.1' }),
    css({ bg: 'neutral.2' }),
    css({ bg: 'neutral.3' }),
    css({ bg: 'neutral.4' }),
    css({ bg: 'neutral.5' }),
    css({ bg: 'neutral.6' }),
    css({ bg: 'neutral.7' }),
    css({ bg: 'neutral.8' }),
    css({ bg: 'neutral.9' }),
    css({ bg: 'neutral.10' }),
    css({ bg: 'neutral.11' }),
    css({ bg: 'neutral.12' }),
  ],
  accent: [
    css({ bg: 'accent.1' }),
    css({ bg: 'accent.2' }),
    css({ bg: 'accent.3' }),
    css({ bg: 'accent.4' }),
    css({ bg: 'accent.5' }),
    css({ bg: 'accent.6' }),
    css({ bg: 'accent.7' }),
    css({ bg: 'accent.8' }),
    css({ bg: 'accent.9' }),
    css({ bg: 'accent.10' }),
    css({ bg: 'accent.11' }),
    css({ bg: 'accent.12' }),
  ],
};

const Pane = ({
  mode,
  children,
}: {
  mode: 'light' | 'dark';
  children: ReactNode;
}) => (
  <div data-color-mode={mode} className={cx(mode, pane)}>
    {children}
  </div>
);

const Sheet = ({
  children,
}: {
  children: (mode: 'light' | 'dark') => ReactNode;
}) => (
  // The Theme sits on an ancestor of the colour-mode regions: Panda matches
  // `[theme] :where(mode)`, so a mode set on the Theme element itself would
  // lose to the page's mode.
  <div
    data-panda-theme="default"
    className={css({
      display: 'grid',
      gridTemplateColumns: { base: '1fr', lg: '1fr 1fr' },
    })}
  >
    <Pane mode="light">{children('light')}</Pane>
    <Pane mode="dark">{children('dark')}</Pane>
  </div>
);

/** A tinted panel holding an inset card, as in the reference settings screen. */
export const InsetCardOnPanel: Story = {
  render: () => (
    <Sheet>
      {() => (
        <section className={panel} aria-label="Project API keys">
          <div className={panelHeader}>
            <span className={title}>Project API keys</span>
            <span className={muted}>
              Your API is secured behind a gateway that requires a key for every
              request.
            </span>
            <button type="button" className={tactileButton}>
              Client docs
            </button>
          </div>
          <div className={card}>
            <div className={cardSection}>
              <span className={title}>Public key</span>
              <span className={muted}>
                Safe to use in a browser with row level security on.
              </span>
              <input
                className={field}
                aria-label="Public key"
                defaultValue="eyJpc3MiOiJzdXBhYmFzZSJ9"
                readOnly
              />
            </div>
            <div className={cardSection}>
              <span className={title}>Secret key</span>
              <span className={muted}>
                Bypasses row level security. Never share it publicly.
              </span>
              <input
                className={field}
                aria-label="Secret key"
                placeholder="Reveal to copy"
              />
            </div>
          </div>
          <div className={panelHeader}>
            <span className={cx(badge, badgeTone.warning)}>
              Upcoming change
            </span>
            <span className={muted}>
              Keys will change to publishable and secret keys.
            </span>
          </div>
        </section>
      )}
    </Sheet>
  ),
};

/** Solid, tactile, default and soft buttons, plus tinted and solid badges. */
export const ControlsAndBadges: Story = {
  render: () => (
    <Sheet>
      {() => (
        <div className={css({ display: 'grid', gap: '5' })}>
          <div className={css({ display: 'flex', gap: '2', flexWrap: 'wrap' })}>
            <button type="button" className={solidButton}>
              Sign in
            </button>
            <button type="button" className={tactileButton}>
              Login with Google
            </button>
            <button type="button" className={defaultButton}>
              Filters
            </button>
            <button type="button" className={softButton}>
              Approve deck
            </button>
          </div>
          <div className={css({ display: 'flex', gap: '2', flexWrap: 'wrap' })}>
            {tones.map((tone) => (
              <span key={tone} className={cx(badge, badgeTone[tone])}>
                {tone}
              </span>
            ))}
          </div>
          <div className={css({ display: 'flex', gap: '2', flexWrap: 'wrap' })}>
            {tones.map((tone) => (
              <span key={tone} className={cx(badge, solidTone[tone])}>
                {tone}
              </span>
            ))}
          </div>
          <input
            className={field}
            aria-label="Email"
            placeholder="john@doe.com"
          />
        </div>
      )}
    </Sheet>
  ),
};

/** The twelve-step neutral and accent scales. */
export const Scales: Story = {
  render: () => (
    <Sheet>
      {() => (
        <div className={css({ display: 'grid', gap: '3' })}>
          {(['neutral', 'accent'] as const).map((scale) => (
            <div key={scale} className={css({ display: 'grid', gap: '1' })}>
              <span className={muted}>{scale}</span>
              <div className={swatchRow}>
                {steps.map((step) => (
                  <div
                    key={step}
                    title={`${scale}.${step}`}
                    className={cx(swatch, swatchColors[scale][step - 1])}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </Sheet>
  ),
};
