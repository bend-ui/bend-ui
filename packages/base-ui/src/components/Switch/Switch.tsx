import { Switch as SwitchPrimitive } from '@base-ui/react/switch';
import {
  switchRecipe,
  type SwitchRecipeVariantProps,
} from '@bend-ui/styled-system/recipes';
import { createSlotRecipeContext } from '@bend-ui/styled-system/jsx';

const { withProvider, withContext } = createSlotRecipeContext(switchRecipe);
const SwitchRoot = withProvider('label', 'root');
const SwitchControl = withContext(SwitchPrimitive.Root, 'control');
const SwitchThumb = withContext(SwitchPrimitive.Thumb, 'thumb');
const SwitchLabel = withContext('span', 'label');
export type SwitchProps = SwitchPrimitive.Root.Props & SwitchRecipeVariantProps;
function Component({ children, size, ...props }: SwitchProps) {
  return (
    <SwitchRoot size={size}>
      <SwitchControl {...props}>
        <SwitchThumb />
      </SwitchControl>
      {children != null && <SwitchLabel>{children}</SwitchLabel>}
    </SwitchRoot>
  );
}
export const Switch = Object.assign(Component, {
  Root: SwitchRoot,
  Control: SwitchControl,
  Thumb: SwitchThumb,
  Label: SwitchLabel,
});
