import * as React from 'react';
import { Separator as SeparatorPrimitive } from '@base-ui/react/separator';
import { styled } from '@bend-ui/styled-system/jsx';
import { separator } from '@bend-ui/styled-system/recipes';
import { withStateClassName } from '../../internal/state-class-name';

export type SeparatorProps = SeparatorPrimitive.Props;

type Orientation = NonNullable<SeparatorProps['orientation']>;

// `orientation` is both a recipe variant and Base UI's own prop. Panda's
// `styled` either consumes a variant or forwards it, never both, so the
// primitive receives its copy under a private name.
const SeparatorBridge = React.forwardRef<
  HTMLDivElement,
  SeparatorPrimitive.Props & { primitiveOrientation?: Orientation }
>(function SeparatorBridge({ primitiveOrientation, ...props }, ref) {
  return (
    <SeparatorPrimitive
      {...props}
      orientation={primitiveOrientation}
      ref={ref}
    />
  );
});

const StyledSeparator = withStateClassName(SeparatorBridge, (Bridge) =>
  styled(Bridge, separator),
);

function Component({ orientation = 'horizontal', ...props }: SeparatorProps) {
  return (
    <StyledSeparator
      {...props}
      orientation={orientation}
      primitiveOrientation={orientation}
    />
  );
}
export const Separator = Object.assign(Component, { Root: Component });
