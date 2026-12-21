import { button } from '@bend-ui/styled-system/recipes';
import * as React from 'react';
import { Button, type ButtonProps } from '../components/Button';

/**
 * Props that only Bend's `Button` understands: its recipe variants plus its
 * convenience props. A trigger forwards everything else to Base UI.
 */
export type ButtonOnlyProps = Pick<
  ButtonProps,
  'variant' | 'size' | 'isFull' | 'isRounded' | 'isLoading' | 'icon' | 'iconEnd'
> & { isDisabled?: boolean };

/**
 * Builds the `render` element of a trigger that renders a Bend `Button` by
 * default (Dialog, AlertDialog, Popover, Menu).
 *
 * Button-only props go on the default `<Button />`. With a custom `render`
 * they are dropped, so `variant`, `isRounded` and the rest never reach the DOM
 * as attributes. `isDisabled` becomes the trigger's `disabled`, so Base UI
 * knows the trigger is disabled whichever element renders it.
 */
export function splitButtonTrigger<
  Props extends { disabled?: boolean },
  Render,
>(
  render: Render | undefined,
  props: Props & ButtonOnlyProps,
): [Render | React.ReactElement, Omit<Props, keyof ButtonOnlyProps>] {
  const [variantProps, rest] = button.splitVariantProps(props);
  const { isDisabled, isLoading, icon, iconEnd, ...triggerProps } =
    rest as typeof rest & ButtonOnlyProps;
  if (isDisabled) {
    (triggerProps as { disabled?: boolean }).disabled = true;
  }
  const element = render ?? (
    <Button
      {...variantProps}
      isLoading={isLoading}
      icon={icon}
      iconEnd={iconEnd}
    />
  );
  return [element, triggerProps as Omit<Props, keyof ButtonOnlyProps>];
}
