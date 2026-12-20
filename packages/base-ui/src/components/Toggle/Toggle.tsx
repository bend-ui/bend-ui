import { Toggle as TogglePrimitive } from '@base-ui/react/toggle';
import { styled } from '@bend-ui/styled-system/jsx';
import { toggle } from '@bend-ui/styled-system/recipes';
import { withStateClassName } from '../../internal/state-class-name';

export type ToggleProps = TogglePrimitive.Props;

// The state helper also keeps ToggleGroup.Item free to add its own slot class.
const ToggleRoot = withStateClassName(TogglePrimitive, (Bridge) =>
  styled(Bridge, toggle),
);

export const Toggle = Object.assign(ToggleRoot, {
  Root: ToggleRoot,
});
