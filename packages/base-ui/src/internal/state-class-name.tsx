'use client';

import { cx } from '@bend-ui/styled-system/css';
import * as React from 'react';

/**
 * Base UI lets `className` and `style` be functions of component state.
 * Panda's generated contexts merge `className` with `cx()`, which keeps only
 * strings, so a callback passed straight through would be dropped.
 *
 * `withStateClassName` carries any callback past the Panda wrapper on a private
 * prop and resolves it inside the primitive, after the slot class is known.
 * This is the only Bend-owned authoring helper (ADR-0004, rule 8). It is not
 * exported from the package.
 *
 * ```tsx
 * const Popup = withStateClassName(Primitive.Popup, (Bridge) =>
 *   withContext(Bridge, 'content'),
 * );
 * ```
 */

const STATE_CALLBACKS = 'bendStateCallbacks';

interface StateCallbacks {
  className?: (state: unknown) => string | undefined;
  style?: (state: unknown) => React.CSSProperties | undefined;
}

type StatefulKeys = 'className' | 'style';

/** Props of the styled part, with the primitive's own `className` / `style`. */
export type WithStateClassNameProps<
  Primitive extends React.ElementType,
  Styled extends React.ElementType,
> = Omit<React.ComponentPropsWithoutRef<Styled>, StatefulKeys> &
  Pick<React.ComponentPropsWithoutRef<Primitive>, StatefulKeys> &
  React.RefAttributes<React.ComponentRef<Primitive>>;

/**
 * @param Primitive A Base UI part whose `className` / `style` accept state callbacks.
 * @param style Wraps the bridge with a Panda context, e.g. `(C) => withContext(C, 'content')`.
 */
export function withStateClassName<
  Primitive extends React.ElementType,
  Styled extends React.ElementType,
>(
  Primitive: Primitive,
  style: (Bridge: Primitive) => Styled,
): React.ForwardRefExoticComponent<WithStateClassNameProps<Primitive, Styled>> {
  const Base = Primitive as React.ElementType;

  const Bridge = React.forwardRef<unknown, Record<string, unknown>>(
    function StateClassNameBridge(props, ref) {
      const {
        [STATE_CALLBACKS]: callbacks,
        className,
        style: styleProp,
        ...rest
      } = props as Record<string, unknown> & {
        [STATE_CALLBACKS]?: StateCallbacks;
        className?: string;
        style?: React.CSSProperties;
      };
      const stateClassName = callbacks?.className;
      const stateStyle = callbacks?.style;
      return (
        <Base
          {...rest}
          ref={ref}
          className={
            stateClassName
              ? (state: unknown) => cx(className, stateClassName(state))
              : className
          }
          style={
            stateStyle
              ? (state: unknown) => ({ ...styleProp, ...stateStyle(state) })
              : styleProp
          }
        />
      );
    },
  );
  Bridge.displayName = getDisplayName(Base);

  const Styled = style(Bridge as unknown as Primitive) as React.ElementType;

  const WithStateClassName = React.forwardRef<
    unknown,
    { className?: unknown; style?: unknown }
  >(function WithStateClassName({ className, style: styleProp, ...rest }, ref) {
    const callbacks: StateCallbacks = {};
    if (typeof className === 'function')
      callbacks.className = className as StateCallbacks['className'];
    if (typeof styleProp === 'function')
      callbacks.style = styleProp as StateCallbacks['style'];
    const hasCallbacks = callbacks.className || callbacks.style;
    return (
      <Styled
        {...rest}
        ref={ref}
        className={typeof className === 'function' ? undefined : className}
        style={typeof styleProp === 'function' ? undefined : styleProp}
        {...(hasCallbacks ? { [STATE_CALLBACKS]: callbacks } : {})}
      />
    );
  });
  WithStateClassName.displayName = `withStateClassName(${getDisplayName(Base)})`;

  return WithStateClassName as never;
}

function getDisplayName(Component: React.ElementType): string {
  if (typeof Component === 'string') return Component;
  return (
    (Component as { displayName?: string }).displayName ??
    (Component as { name?: string }).name ??
    'Component'
  );
}
