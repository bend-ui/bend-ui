import * as React from 'react';
import {
  contextualSurfaceProps,
  SurfaceScopeProvider,
  useSurfaceScope,
  type SurfaceLevel,
} from '../SurfaceContext/SurfaceContext';
import { withStateClassName } from '../../internal/state-class-name';
import { Tooltip as TooltipPrimitive } from '@base-ui/react/tooltip';
import { createSlotRecipeContext } from '@bend-ui/styled-system/jsx';
import { tooltip } from '@bend-ui/styled-system/recipes';

const TooltipProvider = TooltipPrimitive.Provider;
const { withRootProvider, withContext } = createSlotRecipeContext(tooltip);
const TooltipRoot = withRootProvider(TooltipPrimitive.Root) as <Payload>(
  props: TooltipPrimitive.Root.Props<Payload>,
) => React.ReactElement;
const TooltipTrigger = withContext(
  TooltipPrimitive.Trigger,
  'trigger',
) as typeof TooltipPrimitive.Trigger;
const TooltipPortal = TooltipPrimitive.Portal;
const TooltipPositioner = TooltipPrimitive.Positioner;
export type TooltipPopupProps = TooltipPrimitive.Popup.Props & {
  surfaceLevel?: SurfaceLevel;
};
const StyledTooltipPopup = withStateClassName(
  TooltipPrimitive.Popup,
  (Bridge) => withContext(Bridge, 'content'),
);
const TooltipPopup = React.forwardRef<HTMLDivElement, TooltipPopupProps>(
  function TooltipPopup({ surfaceLevel, ...props }, ref) {
    const scope = useSurfaceScope(surfaceLevel);
    return (
      <SurfaceScopeProvider scope={scope}>
        <StyledTooltipPopup
          {...props}
          {...contextualSurfaceProps<TooltipPrimitive.Popup.State>(
            scope,
            props,
          )}
          ref={ref}
        />
      </SurfaceScopeProvider>
    );
  },
);
const TooltipArrow = withContext(TooltipPrimitive.Arrow, 'arrow');

const Component = TooltipRoot;

export const Tooltip = Object.assign(Component, {
  Provider: TooltipProvider,
  Root: TooltipRoot,
  Trigger: TooltipTrigger,
  Portal: TooltipPortal,
  Positioner: TooltipPositioner,
  Popup: TooltipPopup,
  Arrow: TooltipArrow,
});
