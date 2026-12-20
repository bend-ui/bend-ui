import { Input as InputPrimitive } from '@base-ui/react/input';
import {
  createSlotRecipeContext,
  type HTMLStyledProps,
} from '@bend-ui/styled-system/jsx';
import { input, type InputVariantProps } from '@bend-ui/styled-system/recipes';
import type { Assign } from '@bend-ui/styled-system/types';
import type { ReactNode } from 'react';
import { withStateClassName } from '../../internal/state-class-name';

const { withProvider, withContext } = createSlotRecipeContext(input);

export type InputRootProps = Assign<HTMLStyledProps<'div'>, InputVariantProps>;
const InputRoot = withProvider('div', 'root');

export type InputWrapperProps = HTMLStyledProps<'label'>;
const InputWrapper = withContext('label', 'wrapper');

export type InputIconProps = HTMLStyledProps<'span'>;
const InputIcon = withContext('span', 'icon');

export type InputInputProps = InputPrimitive.Props;
const InputControl = withStateClassName(InputPrimitive, (Bridge) =>
  withContext(Bridge, 'input'),
);

// Standalone control: styles itself with the `input` slot, no wrapper markup.
// `size` is the recipe's size variant here, as on `Input`, not the HTML attribute.
export type InputControlProps = Assign<InputPrimitive.Props, InputVariantProps>;
const InputStandaloneControl = withStateClassName(InputPrimitive, (Bridge) =>
  withProvider(Bridge, 'input'),
);

export type InputElementProps = HTMLStyledProps<'div'>;
const InputElement = withContext('div', 'element');

export type InputAddonProps = HTMLStyledProps<'div'>;
const InputAddon = withContext('div', 'addon');

export interface InputOwnProps {
  icon?: ReactNode;
  iconEnd?: ReactNode;
  elementStart?: ReactNode;
  elementEnd?: ReactNode;
  addonStart?: ReactNode;
  addonEnd?: ReactNode;
}

export type InputProps = Assign<
  InputInputProps,
  InputVariantProps & InputOwnProps
>;

const Component = (props: InputProps) => {
  const {
    addonStart,
    addonEnd,
    icon,
    iconEnd,
    elementStart,
    elementEnd,
    size,
    variant,
    ...rest
  } = props;

  return (
    <InputRoot size={size} variant={variant}>
      {addonStart && <InputAddon>{addonStart}</InputAddon>}
      <InputWrapper>
        {icon != null && icon !== false && (
          <InputIcon aria-hidden="true">{icon}</InputIcon>
        )}
        {elementStart && <InputElement>{elementStart}</InputElement>}
        <InputControl {...rest} />
        {elementEnd && <InputElement>{elementEnd}</InputElement>}
        {iconEnd != null && iconEnd !== false && (
          <InputIcon aria-hidden="true">{iconEnd}</InputIcon>
        )}
      </InputWrapper>
      {addonEnd && <InputAddon>{addonEnd}</InputAddon>}
    </InputRoot>
  );
};

Object.assign(Component, { displayName: 'Input' });

export const Input = Object.assign(Component, {
  Root: InputRoot,
  Wrapper: InputWrapper,
  Icon: InputIcon,
  Input: InputControl,
  Control: InputStandaloneControl,
  Element: InputElement,
  Addon: InputAddon,
});
