import * as React from 'react';
import {
  contextualSurfaceProps,
  SurfaceScopeProvider,
  useSurfaceScope,
  type SurfaceLevel,
} from '../SurfaceContext/SurfaceContext';
import { withStateClassName } from '../../internal/state-class-name';
import { Menu as MenuPrimitive } from '@base-ui/react/menu';
import { createSlotRecipeContext, styled } from '@bend-ui/styled-system/jsx';
import { menu } from '@bend-ui/styled-system/recipes';
import type { ButtonProps } from '../Button';
import { splitButtonTrigger } from '../../internal/button-trigger';
import type { Assign } from '@bend-ui/styled-system/types';

const { withRootProvider, withContext } = createSlotRecipeContext(menu);
const MenuRoot = withRootProvider(MenuPrimitive.Root) as <Payload>(
  props: MenuPrimitive.Root.Props<Payload>,
) => React.ReactElement;

export type MenuTriggerProps<Payload = unknown> = Assign<
  ButtonProps,
  MenuPrimitive.Trigger.Props<Payload>
>;

// styled() keeps style props working when a custom `render` replaces Button;
// the state helper keeps Base UI className callbacks.
const StyledMenuTrigger = withStateClassName(MenuPrimitive.Trigger, (Bridge) =>
  styled(Bridge),
);

const MenuTrigger = React.forwardRef<HTMLButtonElement, MenuTriggerProps>(
  function MenuTrigger({ render, ...props }, ref) {
    const [element, triggerProps] = splitButtonTrigger(render, props);
    return (
      <StyledMenuTrigger
        render={element}
        {...(triggerProps as MenuPrimitive.Trigger.Props)}
        ref={ref}
      />
    );
  },
) as <Payload>(
  props: MenuTriggerProps<Payload> & React.RefAttributes<HTMLElement>,
) => React.ReactElement;

const MenuPortal = MenuPrimitive.Portal;
const MenuPositioner = withContext(MenuPrimitive.Positioner, 'positioner');
const MenuBackdrop = MenuPrimitive.Backdrop;
export type MenuPopupProps = MenuPrimitive.Popup.Props & {
  surfaceLevel?: SurfaceLevel;
};
const StyledMenuPopup = withStateClassName(MenuPrimitive.Popup, (Bridge) =>
  withContext(Bridge, 'root'),
);
const MenuPopup = React.forwardRef<HTMLDivElement, MenuPopupProps>(
  function MenuPopup({ surfaceLevel, ...props }, ref) {
    const scope = useSurfaceScope(surfaceLevel);
    return (
      <SurfaceScopeProvider scope={scope}>
        <StyledMenuPopup
          {...props}
          {...contextualSurfaceProps<MenuPrimitive.Popup.State>(scope, props)}
          ref={ref}
        />
      </SurfaceScopeProvider>
    );
  },
);
const MenuArrow = withContext(MenuPrimitive.Arrow, 'arrow');
const MenuItem = withContext(MenuPrimitive.Item, 'item');
const MenuGroup = withContext(MenuPrimitive.Group, 'itemGroup');
const MenuGroupLabel = withContext(MenuPrimitive.GroupLabel, 'itemGroupLabel');
const MenuRadioGroup = withContext(MenuPrimitive.RadioGroup, 'radioGroup');
const MenuRadioItem = withContext(MenuPrimitive.RadioItem, 'item');
const MenuRadioItemIndicator = withContext(
  MenuPrimitive.RadioItemIndicator,
  'itemIndicator',
);
const MenuCheckboxItem = withContext(
  MenuPrimitive.CheckboxItem,
  'checkboxItem',
);
const MenuCheckboxItemIndicator = withContext(
  MenuPrimitive.CheckboxItemIndicator,
  'indicator',
);
const MenuSubmenuTrigger = withContext(MenuPrimitive.SubmenuTrigger, 'item');
const MenuSeparator = withContext(MenuPrimitive.Separator, 'separator');

export type MenuContentProps = MenuPopupProps;
const MenuContent = React.forwardRef<HTMLDivElement, MenuContentProps>(
  function MenuContent({ children, ...props }, ref) {
    return (
      <MenuPortal>
        <MenuPositioner sideOffset={8}>
          <MenuPopup {...props} ref={ref}>
            {children}
          </MenuPopup>
        </MenuPositioner>
      </MenuPortal>
    );
  },
);

export type MenuProps<Payload = unknown> = MenuPrimitive.Root.Props<Payload>;

const Component = MenuRoot;

export const Menu = Object.assign(Component, {
  Root: MenuRoot,
  Trigger: MenuTrigger,
  Positioner: MenuPositioner,
  Portal: MenuPortal,
  Backdrop: MenuBackdrop,
  Popup: MenuPopup,
  Arrow: MenuArrow,
  Item: MenuItem,
  Group: MenuGroup,
  GroupLabel: MenuGroupLabel,
  RadioGroup: MenuRadioGroup,
  RadioItem: MenuRadioItem,
  RadioItemIndicator: MenuRadioItemIndicator,
  CheckboxItem: MenuCheckboxItem,
  CheckboxItemIndicator: MenuCheckboxItemIndicator,
  SubmenuTrigger: MenuSubmenuTrigger,
  Separator: MenuSeparator,
  Content: MenuContent,
});
