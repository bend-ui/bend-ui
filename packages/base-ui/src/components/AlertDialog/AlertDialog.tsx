import { alertDialog } from '@bend-ui/styled-system/recipes';
import { AlertDialog as AlertDialogPrimitive } from '@base-ui/react/alert-dialog';
import * as React from 'react';
import { createSlotRecipeContext, styled } from '@bend-ui/styled-system/jsx';
import type { ButtonProps } from '../Button';
import type { Assign } from '@bend-ui/styled-system/types';
import { splitButtonTrigger } from '../../internal/button-trigger';
import { withStateClassName } from '../../internal/state-class-name';

export interface AlertDialogRootProps extends AlertDialogPrimitive.Root.Props {
  children?: React.ReactNode;
}
const { withRootProvider, withContext } = createSlotRecipeContext(alertDialog);
const AlertDialogRoot = withRootProvider(AlertDialogPrimitive.Root);

export type AlertDialogTriggerProps = Assign<
  ButtonProps,
  AlertDialogPrimitive.Trigger.Props
> & {
  children?: React.ReactNode;
};
// styled() keeps style props working when a custom `render` replaces Button;
// the state helper keeps Base UI className callbacks.
const StyledAlertDialogTrigger = withStateClassName(
  AlertDialogPrimitive.Trigger,
  (Bridge) => styled(Bridge),
);

const AlertDialogTrigger = React.forwardRef<
  HTMLButtonElement,
  AlertDialogTriggerProps
>(function AlertDialogTrigger({ render, ...props }, ref) {
  const [element, triggerProps] = splitButtonTrigger(render, props);
  return (
    <StyledAlertDialogTrigger
      render={element}
      {...(triggerProps as AlertDialogPrimitive.Trigger.Props)}
      ref={ref}
    />
  );
});

export interface AlertDialogPortalProps
  extends AlertDialogPrimitive.Portal.Props {
  children?: React.ReactNode;
}
const AlertDialogPortal = AlertDialogPrimitive.Portal;

export interface AlertDialogBackdropProps extends React.ComponentPropsWithoutRef<
  typeof AlertDialogPrimitive.Backdrop
> {
  children?: React.ReactNode;
}
const AlertDialogBackdrop = withContext(
  AlertDialogPrimitive.Backdrop,
  'overlay',
);

export interface AlertDialogPopupProps
  extends AlertDialogPrimitive.Popup.Props {
  children?: React.ReactNode;
}
const AlertDialogPopup = withContext(AlertDialogPrimitive.Popup, 'content');

export interface AlertDialogTitleProps
  extends AlertDialogPrimitive.Title.Props {
  children?: React.ReactNode;
}
const AlertDialogTitle = withContext(AlertDialogPrimitive.Title, 'title');

export interface AlertDialogDescriptionProps
  extends AlertDialogPrimitive.Description.Props {
  children?: React.ReactNode;
}
const AlertDialogDescription = withContext(
  AlertDialogPrimitive.Description,
  'description',
);

export interface AlertDialogCloseProps
  extends AlertDialogPrimitive.Close.Props {
  children?: React.ReactNode;
}
const AlertDialogClose = withContext(AlertDialogPrimitive.Close, 'close');

export interface AlertDialogProps extends AlertDialogRootProps {
  title?: React.ReactNode;
  description?: React.ReactNode;
}

const Component = (props: AlertDialogProps) => {
  return <AlertDialogRoot {...props} />;
};

export const AlertDialog = Object.assign(Component, {
  Root: AlertDialogRoot,
  Trigger: AlertDialogTrigger,
  Portal: AlertDialogPortal,
  Backdrop: AlertDialogBackdrop,
  Popup: AlertDialogPopup,
  Title: AlertDialogTitle,
  Description: AlertDialogDescription,
  Close: AlertDialogClose,
});
