import { Toggle as TogglePrimitive } from '@base-ui/react/toggle';
import { styled } from '@bend-ui/styled-system/jsx';
import { toggle } from '@bend-ui/styled-system/recipes';
import { withStateClassName } from '../../internal/state-class-name';

export type ToggleProps = TogglePrimitive.Props;

// A plain component, not a Panda styled one, so ToggleGroup.Item can add its
// own slot class on top through withContext.
const ToggleRoot = withStateClassName(TogglePrimitive, (Bridge) =>
  styled(Bridge, toggle),
);

export const Toggle = Object.assign(ToggleRoot, {
  Root: ToggleRoot,
});
