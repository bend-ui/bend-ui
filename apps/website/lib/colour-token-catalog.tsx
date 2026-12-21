'use client';

import { css, cx } from '@bend-ui/styled-system/css';
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';

/**
 * Review pages for the Bend default colour and surface roles. Every swatch
 * paints a live CSS variable, so the page always shows what the preset
 * generates, in light and dark side by side.
 */

type Mode = 'light' | 'dark';

const colorVar = (path: string) => `var(--colors-${path.replace(/\./g, '-')})`;
const shadowVar = (path: string) =>
  `var(--shadows-${path.replace(/\./g, '-')})`;

interface RoleRow {
  token: string;
  /** Token painted as text over the swatch, to show the intended pair. */
  on?: string;
  note: string;
}

export const roleGroups: Array<{ title: string; rows: RoleRow[] }> = [
  {
    title: 'Canvas and text',
    rows: [
      { token: 'background', on: 'foreground', note: 'App canvas' },
      { token: 'foreground', note: 'Primary text' },
      { token: 'muted', note: 'Secondary text, 4.5:1 on every surface' },
      { token: 'link', note: 'Links, 4.5:1 on every surface' },
      {
        token: 'background.inverse',
        on: 'background.inverse.foreground',
        note: 'Polarity flip: tooltips, dark rails',
      },
    ],
  },
  {
    title: 'Surfaces',
    rows: [
      {
        token: 'surface',
        on: 'surface.foreground',
        note: 'Cards and content containers',
      },
      {
        token: 'surface.hover',
        on: 'surface.foreground',
        note: 'Hovered row or card',
      },
      {
        token: 'surface.secondary',
        on: 'surface.secondary.foreground',
        note: 'Tinted panel that holds inset surfaces',
      },
      {
        token: 'surface.tertiary',
        on: 'surface.tertiary.foreground',
        note: 'Inset well: code, table stripes',
      },
      {
        token: 'overlay',
        on: 'overlay.foreground',
        note: 'Popovers, menus, dialogs',
      },
      { token: 'backdrop', note: 'Scrim behind modal overlays' },
    ],
  },
  {
    title: 'Lines and focus',
    rows: [
      { token: 'border', note: 'Default container border' },
      { token: 'border.secondary', note: 'Interactive boundaries' },
      { token: 'border.tertiary', note: 'Faint edges' },
      { token: 'separator', note: 'Dividers' },
      { token: 'focus', note: 'Focus ring, 3:1 on every surface' },
    ],
  },
  {
    title: 'Fields',
    rows: [
      { token: 'field.background', on: 'field.foreground', note: 'Input fill' },
      { token: 'field.placeholder', note: 'Placeholder text' },
      { token: 'field.border', note: 'Resting input border, 3:1' },
      { token: 'field.border.hover', note: 'Hovered input border' },
      { token: 'field.border.focus', note: 'Focused input border' },
    ],
  },
];

export const tones = [
  'default',
  'accent',
  'success',
  'warning',
  'danger',
  'info',
] as const;
export const scales = [
  'neutral',
  'accent',
  'success',
  'warning',
  'danger',
] as const;
const steps = Array.from({ length: 12 }, (_, index) => index + 1);

/* -------------------------------------------------------------------------- */
/* Layout                                                                      */
/* -------------------------------------------------------------------------- */

const sheet = css({
  display: 'grid',
  gridTemplateColumns: { base: '1fr', lg: '1fr 1fr' },
  borderRadius: 'lg',
  overflow: 'hidden',
  borderWidth: '1px',
  borderColor: 'stroke.weak',
  marginBlock: '6',
  // Keep the docs prose styles out of the samples.
  '& p': { margin: 0 },
});

const pane = css({
  display: 'grid',
  alignContent: 'start',
  gap: '3',
  padding: '4',
  background: 'background',
  color: 'foreground',
  fontSize: 'sm',
  minWidth: 0,
});

const paneLabel = css({
  fontSize: 'xs',
  fontWeight: 'semibold',
  textTransform: 'uppercase',
  letterSpacing: '0.06em',
  color: 'muted',
});

/**
 * The Bend default theme sits on the ancestor so each colour-mode pane below
 * resolves its own references (see docs/colour-and-surfaces.md).
 */
function Sheet({ children }: { children: (mode: Mode) => ReactNode }) {
  return (
    <div data-panda-theme="default" className={sheet}>
      {(['light', 'dark'] as const).map((mode) => (
        <div key={mode} data-color-mode={mode} className={cx(mode, pane)}>
          <span className={paneLabel}>{mode}</span>
          {children(mode)}
        </div>
      ))}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Resolved values                                                             */
/* -------------------------------------------------------------------------- */

const toHex = (value: string) => {
  const match = value.match(/^rgba?\(([^)]+)\)$/);
  if (!match) return value;
  const [r, g, b, a] = match[1]
    .split(/[\s,/]+/)
    .filter(Boolean)
    .map(Number);
  const hex = [r, g, b]
    .map((channel) => channel.toString(16).padStart(2, '0'))
    .join('');
  return a !== undefined && a < 1
    ? `#${hex} / ${Math.round(a * 100)}%`
    : `#${hex}`;
};

/** Reads the computed colour of the swatch so reviewers see the real value. */
function useResolved<T extends HTMLElement>(
  property: 'backgroundColor' | 'borderColor',
) {
  const ref = useRef<T>(null);
  const [value, setValue] = useState('');
  useEffect(() => {
    if (!ref.current) return;
    const read = () =>
      ref.current && setValue(toHex(getComputedStyle(ref.current)[property]));
    read();
    // Re-read when the site colour mode changes (next-themes toggles a class).
    const observer = new MutationObserver(read);
    observer.observe(document.documentElement, { attributes: true });
    return () => observer.disconnect();
  }, [property]);
  return [ref, value] as const;
}

/* -------------------------------------------------------------------------- */
/* Roles                                                                        */
/* -------------------------------------------------------------------------- */

const row = css({
  display: 'grid',
  gridTemplateColumns: '3.5rem 1fr',
  alignItems: 'center',
  gap: '3',
});

const swatch = css({
  height: '9',
  borderRadius: 'md',
  display: 'grid',
  placeItems: 'center',
  fontSize: 'xs',
  fontWeight: 'semibold',
  boxShadow: 'inset 0 0 0 1px {colors.neutral.a4}',
});

const tokenName = css({
  fontFamily: 'mono',
  fontSize: 'xs',
  fontWeight: 'medium',
});
const meta = css({ color: 'muted', fontSize: 'xs', overflowWrap: 'anywhere' });

const lineTokens = new Set([
  'border',
  'border.secondary',
  'border.tertiary',
  'separator',
  'focus',
]);
const textTokens = new Set([
  'foreground',
  'muted',
  'link',
  'field.placeholder',
]);
const borderTokens = new Set([
  'field.border',
  'field.border.hover',
  'field.border.focus',
]);

function RoleSwatch({ token, on, note }: RoleRow) {
  const isText = textTokens.has(token);
  const isLine = lineTokens.has(token) || borderTokens.has(token);
  const [ref, value] = useResolved<HTMLDivElement>(
    isLine ? 'borderColor' : 'backgroundColor',
  );
  const [textRef, textValue] = useResolved<HTMLSpanElement>('backgroundColor');

  let style: CSSProperties;
  if (isText) {
    style = { background: colorVar('surface'), color: colorVar(token) };
  } else if (isLine) {
    style = {
      background: colorVar('surface'),
      border: `${lineTokens.has(token) && token !== 'focus' ? 1 : 2}px solid ${colorVar(token)}`,
      boxShadow: 'none',
    };
  } else {
    style = {
      background: colorVar(token),
      color: on ? colorVar(on) : undefined,
    };
  }

  return (
    <div className={row}>
      <div ref={ref} className={swatch} style={style}>
        {(isText || on) && 'Aa'}
        {isText && (
          // Hidden probe that resolves the text colour for the value label.
          <span
            ref={textRef}
            hidden
            style={{ backgroundColor: colorVar(token) }}
          />
        )}
      </div>
      <div>
        <div className={tokenName}>{token}</div>
        <div className={meta}>
          {note}
          {(isText ? textValue : value) && ` · ${isText ? textValue : value}`}
        </div>
      </div>
    </div>
  );
}

const groupTitle = css({
  fontWeight: 'semibold',
  fontSize: 'sm',
  marginTop: '2',
});

export function ColourRoleCatalog() {
  return (
    <Sheet>
      {() =>
        roleGroups.map((group) => (
          <div
            key={group.title}
            className={css({ display: 'grid', gap: '2.5' })}
          >
            <span className={groupTitle}>{group.title}</span>
            {group.rows.map((item) => (
              <RoleSwatch key={item.token} {...item} />
            ))}
          </div>
        ))
      }
    </Sheet>
  );
}

/* -------------------------------------------------------------------------- */
/* Surface stack                                                               */
/* -------------------------------------------------------------------------- */

const stackPanel = css({
  display: 'grid',
  gap: '3',
  padding: '3',
  borderRadius: 'lg',
  background: 'surface.secondary',
});

const stackCard = css({
  display: 'grid',
  gap: '3',
  padding: '4',
  borderRadius: 'md',
  background: 'surface',
  boxShadow: 'surface',
});

const stackWell = css({
  padding: '3',
  borderRadius: 'sm',
  background: 'surface.tertiary',
  fontFamily: 'mono',
  fontSize: 'xs',
});

const stackField = css({
  height: '9',
  paddingInline: '3',
  borderRadius: 'md',
  borderWidth: '1px',
  borderColor: 'field.border',
  background: 'field.background',
  color: 'field.foreground',
  boxShadow: 'field',
  display: 'flex',
  alignItems: 'center',
});

const stackOverlay = css({
  justifySelf: 'end',
  padding: '3',
  borderRadius: 'md',
  background: 'overlay',
  boxShadow: 'overlay',
  fontSize: 'xs',
});

const label = css({ fontFamily: 'mono', fontSize: 'xs', color: 'muted' });

export function SurfaceStack() {
  return (
    <Sheet>
      {() => (
        <>
          <span className={label}>background</span>
          <div className={stackPanel}>
            <span className={label}>surface.secondary</span>
            <div className={stackCard}>
              <span className={label}>surface · shadow surface</span>
              <div className={stackField}>
                <span className={label}>field.* · shadow field</span>
              </div>
              <div className={stackWell}>surface.tertiary</div>
            </div>
            <div className={stackOverlay}>
              <span className={label}>overlay · shadow overlay</span>
            </div>
          </div>
        </>
      )}
    </Sheet>
  );
}

/* -------------------------------------------------------------------------- */
/* Tones                                                                       */
/* -------------------------------------------------------------------------- */

const toneRow = css({
  display: 'grid',
  gridTemplateColumns: '5rem repeat(3, 1fr)',
  gap: '2',
  alignItems: 'center',
});

const chip = css({
  height: '8',
  borderRadius: 'md',
  display: 'grid',
  placeItems: 'center',
  fontSize: 'xs',
  fontWeight: 'medium',
  whiteSpace: 'nowrap',
});

const softChip = (tone: string, state: string) => ({
  background: colorVar(state ? `${tone}.soft.${state}` : `${tone}.soft`),
  color: colorVar(`${tone}.soft.foreground`),
});

export function ToneCatalog() {
  return (
    <Sheet>
      {() => (
        <>
          <div className={cx(toneRow, meta)}>
            <span />
            <span>DEFAULT / hover / active</span>
            <span>soft / hover / active</span>
            <span>border</span>
          </div>
          {tones.map((tone) => (
            <div key={tone} className={toneRow}>
              <span className={tokenName}>{tone}</span>
              <div
                className={css({
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: '1',
                })}
              >
                {['', 'hover', 'active'].map((state) => (
                  <span
                    key={state}
                    className={chip}
                    title={state ? `${tone}.${state}` : tone}
                    style={{
                      background: colorVar(state ? `${tone}.${state}` : tone),
                      color: colorVar(`${tone}.foreground`),
                    }}
                  >
                    Aa
                  </span>
                ))}
              </div>
              <div
                className={css({
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: '1',
                })}
              >
                {['', 'hover', 'active'].map((state) => (
                  <span
                    key={state}
                    className={chip}
                    title={state ? `${tone}.soft.${state}` : `${tone}.soft`}
                    style={softChip(tone, state)}
                  >
                    Aa
                  </span>
                ))}
              </div>
              {tone === 'default' ? (
                <span className={meta}>n/a</span>
              ) : (
                <span
                  className={chip}
                  title={`${tone}.border`}
                  style={{
                    border: `1px solid ${colorVar(`${tone}.border`)}`,
                    color: colorVar(`${tone}.soft.foreground`),
                  }}
                >
                  Aa
                </span>
              )}
            </div>
          ))}
        </>
      )}
    </Sheet>
  );
}

/* -------------------------------------------------------------------------- */
/* Scales                                                                      */
/* -------------------------------------------------------------------------- */

const scaleRow = css({
  display: 'grid',
  gridTemplateColumns: '4.5rem repeat(12, 1fr)',
  gap: '1',
  alignItems: 'center',
});

const step = css({ height: '7', borderRadius: 'sm' });

export function ScaleCatalog() {
  return (
    <Sheet>
      {() => (
        <>
          <div className={cx(scaleRow, meta)}>
            <span />
            {steps.map((n) => (
              <span key={n} className={css({ textAlign: 'center' })}>
                {n}
              </span>
            ))}
          </div>
          {scales.map((scale) => (
            <div key={scale} className={css({ display: 'grid', gap: '1' })}>
              <div className={scaleRow}>
                <span className={tokenName}>{scale}</span>
                {steps.map((n) => (
                  <span
                    key={n}
                    className={step}
                    title={`${scale}.${n}`}
                    style={{ background: colorVar(`${scale}.${n}`) }}
                  />
                ))}
              </div>
              <div className={scaleRow}>
                <span className={meta}>alpha</span>
                {steps.map((n) => (
                  <span
                    key={n}
                    className={step}
                    title={`${scale}.a${n}`}
                    style={{ background: colorVar(`${scale}.a${n}`) }}
                  />
                ))}
              </div>
            </div>
          ))}
        </>
      )}
    </Sheet>
  );
}

/* -------------------------------------------------------------------------- */
/* Shadows                                                                     */
/* -------------------------------------------------------------------------- */

const shadowTokens = [
  { token: 'surface', note: 'Cards' },
  { token: 'overlay', note: 'Popovers, menus, dialogs' },
  { token: 'field', note: 'Form fields' },
  { token: 'tactile', note: 'Raised buttons and toggles' },
  { token: 'focusRing', note: 'Focus ring' },
];

export function ShadowCatalog() {
  return (
    <Sheet>
      {() => (
        <div
          className={css({
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(8rem, 1fr))',
            gap: '4',
            padding: '2',
          })}
        >
          {shadowTokens.map(({ token, note }) => (
            <div key={token} className={css({ display: 'grid', gap: '2' })}>
              <div
                className={css({
                  height: '16',
                  borderRadius: 'md',
                  background: 'surface',
                })}
                style={{ boxShadow: shadowVar(token) }}
              />
              <span className={tokenName}>{token}</span>
              <span className={meta}>{note}</span>
            </div>
          ))}
        </div>
      )}
    </Sheet>
  );
}
