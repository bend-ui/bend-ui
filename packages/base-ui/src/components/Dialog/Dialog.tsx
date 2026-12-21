import * as React from 'react';
import {
  contextualSurfaceProps,
  SurfaceScopeProvider,
  useSurfaceScope,
  type SurfaceLevel,
} from '../SurfaceContext/SurfaceContext';
import { Dialog as DialogPrimitive } from '@base-ui/react/dialog';
import {
  dialog,
  DialogVariantProps,
  backdrop,
} from '@bend-ui/styled-system/recipes';
import { splitButtonTrigger } from '../../internal/button-trigger';
import { withStateClassName } from '../../internal/state-class-name';
import {
  createSlotRecipeContext,
  styled,
  type HTMLStyledProps,
} from '@bend-ui/styled-system/jsx';
import type { ButtonProps } from '../Button';
import { Assign } from '@bend-ui/styled-system/types';

export interface DialogRootProps
  extends DialogPrimitive.Root.Props, DialogVariantProps {}

const { withRootProvider, withContext } = createSlotRecipeContext(dialog);
const DialogRoot = withRootProvider(DialogPrimitive.Root);

export type DialogTriggerProps = Assign<
  ButtonProps,
  DialogPrimitive.Trigger.Props
>;

// styled() keeps style props working when a custom `render` replaces Button;
// the state helper keeps Base UI className callbacks.
const StyledDialogTrigger = withStateClassName(
  DialogPrimitive.Trigger,
  (Bridge) => styled(Bridge),
);

const DialogTrigger = React.forwardRef<HTMLButtonElement, DialogTriggerProps>(
  function DialogTrigger({ render, ...props }, ref) {
    const [element, triggerProps] = splitButtonTrigger(render, props);
    return (
      <StyledDialogTrigger
        render={element}
        {...(triggerProps as DialogPrimitive.Trigger.Props)}
        ref={ref}
      />
    );
  },
);

export type DialogPortalProps = DialogPrimitive.Portal.Props;

const DialogPortal = DialogPrimitive.Portal;

export type DialogBackdropProps = DialogPrimitive.Backdrop.Props;

const DialogBackdrop = styled(DialogPrimitive.Backdrop, backdrop);

export type DialogPositionerProps = HTMLStyledProps<'div'>;

const DialogPositioner = withContext('div', 'positioner');

export type DialogPopupProps = Assign<
  HTMLStyledProps<'div'>,
  DialogPrimitive.Popup.Props
> & {
  surfaceLevel?: SurfaceLevel;
};

const StyledDialogPopup = withStateClassName(DialogPrimitive.Popup, (Bridge) =>
  withContext(Bridge, 'content'),
);

const DialogPopup = React.forwardRef<HTMLDivElement, DialogPopupProps>(
  function DialogPopup({ surfaceLevel, ...props }, ref) {
    const scope = useSurfaceScope(surfaceLevel);
    return (
      <SurfaceScopeProvider scope={scope}>
        <StyledDialogPopup
          {...props}
          {...contextualSurfaceProps<DialogPrimitive.Popup.State>(scope, props)}
          ref={ref}
        />
      </SurfaceScopeProvider>
    );
  },
);

export type DialogTitleProps = DialogPrimitive.Title.Props;

const DialogTitle = withContext(DialogPrimitive.Title, 'title');

export type DialogDescriptionProps = DialogPrimitive.Description.Props;

const DialogDescription = withContext(
  DialogPrimitive.Description,
  'description',
);

export type DialogCloseProps = DialogPrimitive.Close.Props;

const DialogClose = withContext(DialogPrimitive.Close, 'closeTrigger');

export interface DialogProps extends DialogRootProps {
  title?: string;
  description?: string;
}

const Component = (props: DialogProps) => {
  return <DialogRoot {...props} />;
};

export const Dialog = Object.assign(Component, {
  Root: DialogRoot,
  Trigger: DialogTrigger,
  Portal: DialogPortal,
  Positioner: DialogPositioner,
  Backdrop: DialogBackdrop,
  Popup: DialogPopup,
  Title: DialogTitle,
  Description: DialogDescription,
  Close: DialogClose,
});
