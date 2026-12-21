import { Checkbox as CheckboxPrimitive } from '@base-ui/react/checkbox';
import {
  checkbox,
  type CheckboxVariantProps,
} from '@bend-ui/styled-system/recipes';
import { CheckIcon, MinusIcon } from 'lucide-react';
import { createSlotRecipeContext } from '@bend-ui/styled-system/jsx';

export type CheckboxRootProps = CheckboxPrimitive.Root.Props;

const { withProvider, withContext } = createSlotRecipeContext(checkbox);

// Composition entry point: the control provides the recipe on its own, so it
// can be used without a wrapping label.
const CheckboxRoot = withProvider(CheckboxPrimitive.Root, 'control');

export type CheckboxIndicatorProps = CheckboxPrimitive.Indicator.Props;

const CheckboxIndicator = withContext(CheckboxPrimitive.Indicator, 'indicator');

// The wrapping label is the hit target and owns the row layout (`root` slot).
const CheckboxLabel = withProvider('label', 'root');

// Parts used by the convenience component, under the label's provider.
const CheckboxControl = withContext(CheckboxPrimitive.Root, 'control');
const CheckboxText = withContext('span', 'label');

export type CheckboxProps = CheckboxRootProps & CheckboxVariantProps;

const Component = (props: CheckboxProps) => {
  const { children, size, ...rest } = props;
  return (
    <CheckboxLabel size={size}>
      <CheckboxControl {...rest}>
        <CheckboxIndicator aria-hidden="true">
          {rest.indeterminate ? <MinusIcon /> : <CheckIcon />}
        </CheckboxIndicator>
      </CheckboxControl>
      <CheckboxText>{children}</CheckboxText>
    </CheckboxLabel>
  );
};

Object.assign(Component, { displayName: 'Checkbox' });

export const Checkbox = Object.assign(Component, {
  Root: CheckboxRoot,
  Indicator: CheckboxIndicator,
  Label: CheckboxLabel,
});
