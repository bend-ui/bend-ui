import { Toggle } from '../Toggle';
import { ToggleGroup as ToggleGroupPrimitive } from '@base-ui/react/toggle-group';
import { toggleGroup } from '@bend-ui/styled-system/recipes';
import { createSlotRecipeContext } from '@bend-ui/styled-system/jsx';
import { withStateClassName } from '../../internal/state-class-name';

const { withProvider, withContext } = createSlotRecipeContext(toggleGroup);

const ToggleGroupRoot = withProvider(ToggleGroupPrimitive, 'root');
const ToggleGroupItem = withStateClassName(Toggle.Root, (Bridge) =>
  withContext(Bridge, 'item'),
);

export const ToggleGroup = Object.assign(ToggleGroupRoot, {
  Root: ToggleGroupRoot,
  Item: ToggleGroupItem,
});
