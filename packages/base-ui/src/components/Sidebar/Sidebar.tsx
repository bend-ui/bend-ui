'use client';

import * as React from 'react';
import { PanelLeftIcon } from 'lucide-react';
import { useRender } from '@base-ui/react/use-render';
import {
  createSlotRecipeContext,
  type HTMLStyledProps,
} from '@bend-ui/styled-system/jsx';
import { sidebar } from '@bend-ui/styled-system/recipes';
import { ScrollArea } from '../ScrollArea';

const { withProvider, withContext } = createSlotRecipeContext(sidebar);

const SIDEBAR_WIDTH = '16rem';
const SIDEBAR_WIDTH_ICON = '3.5rem';
const SIDEBAR_WIDTH_MOBILE = '18rem';
const SIDEBAR_KEYBOARD_SHORTCUT = 'b';
const MOBILE_QUERY = '(max-width: 767px)';

type SidebarContextValue = {
  open: boolean;
  setOpen: (open: boolean) => void;
  openMobile: boolean;
  setOpenMobile: (open: boolean) => void;
  isMobile: boolean;
  toggleSidebar: () => void;
  state: 'expanded' | 'collapsed';
  sidebarId: string;
  /** The id the root actually renders, which may be one the caller passed. */
  rootId: string;
  setRootId: (id: string | undefined) => void;
};

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

// Focus the first candidate that actually takes focus (rendered, enabled),
// falling back to the drawer itself so focus never stays behind the overlay.
const focusFirst = (root: HTMLElement) => {
  for (const element of root.querySelectorAll<HTMLElement>(FOCUSABLE)) {
    element.focus();
    if (document.activeElement === element) {
      return;
    }
  }

  if (!root.hasAttribute('tabindex')) {
    root.setAttribute('tabindex', '-1');
  }
  root.focus();
};

const SidebarContext = React.createContext<SidebarContextValue | null>(null);

export const useSidebar = () => {
  const context = React.useContext(SidebarContext);

  if (!context) {
    throw new Error('useSidebar must be used within Sidebar.Provider');
  }

  return context;
};

const useIsMobile = () => {
  const [isMobile, setIsMobile] = React.useState(false);

  React.useEffect(() => {
    if (typeof window.matchMedia !== 'function') {
      return;
    }

    const media = window.matchMedia(MOBILE_QUERY);
    const update = () => setIsMobile(media.matches);

    update();
    media.addEventListener('change', update);

    return () => media.removeEventListener('change', update);
  }, []);

  return isMobile;
};

type SidebarProviderElementProps = HTMLStyledProps<'div'> & {
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
};

const SidebarProviderElement = withProvider('div', 'provider');

const SidebarProvider = (props: SidebarProviderElementProps) => {
  const {
    children,
    defaultOpen = true,
    open: openProp,
    onOpenChange,
    style,
    ...rest
  } = props;
  const [_open, _setOpen] = React.useState(defaultOpen);
  const [openMobile, setOpenMobile] = React.useState(false);
  const isMobile = useIsMobile();
  const sidebarId = React.useId();
  const [rootIdOverride, setRootId] = React.useState<string | undefined>();
  const returnFocus = React.useRef<HTMLElement | null>(null);
  // A sidebar nested inside another one leaves the keyboard shortcut to the
  // outermost provider, so one key press never toggles both.
  const isNested = React.useContext(SidebarContext) !== null;
  const open = openProp ?? _open;

  const setOpen = React.useCallback(
    (value: boolean) => {
      onOpenChange?.(value);

      if (openProp === undefined) {
        _setOpen(value);
      }
    },
    [onOpenChange, openProp],
  );

  const toggleSidebar = React.useCallback(() => {
    if (isMobile) {
      // Record the opener now: once the drawer opens the inset turns inert
      // and the browser moves focus to the body.
      if (!openMobile) {
        returnFocus.current = document.activeElement as HTMLElement | null;
      }
      setOpenMobile(!openMobile);
      return;
    }

    setOpen(!open);
  }, [isMobile, open, openMobile, setOpen]);

  React.useEffect(() => {
    if (isNested) {
      return;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.key.toLowerCase() !== SIDEBAR_KEYBOARD_SHORTCUT ||
        (!event.metaKey && !event.ctrlKey)
      ) {
        return;
      }

      event.preventDefault();
      toggleSidebar();
    };

    window.addEventListener('keydown', onKeyDown);

    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isNested, toggleSidebar]);

  React.useEffect(() => {
    if (!isMobile || !openMobile) {
      return;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') {
        return;
      }

      event.preventDefault();
      setOpenMobile(false);
    };

    document.addEventListener('keydown', onKeyDown);

    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isMobile, openMobile]);

  // Move focus into the drawer when it opens and back to its opener when it
  // closes, so keyboard users never land behind the overlay.
  const mobileOpen = isMobile && openMobile;
  React.useEffect(() => {
    const root = Array.from(
      document.querySelectorAll<HTMLElement>('[data-sidebar-root]'),
    ).find((element) => element.dataset.sidebarRoot === sidebarId);
    if (!root) {
      return;
    }

    if (mobileOpen) {
      const frame = requestAnimationFrame(() => {
        focusFirst(root);
      });

      return () => cancelAnimationFrame(frame);
    }

    const target = returnFocus.current;
    returnFocus.current = null;
    if (
      target?.isConnected &&
      (root.contains(document.activeElement) ||
        document.activeElement === document.body)
    ) {
      target.focus();
    }

    return undefined;
  }, [mobileOpen, sidebarId]);

  const value = React.useMemo<SidebarContextValue>(
    () => ({
      open,
      setOpen,
      openMobile,
      setOpenMobile,
      isMobile,
      toggleSidebar,
      state: open ? 'expanded' : 'collapsed',
      sidebarId,
      rootId: rootIdOverride ?? sidebarId,
      setRootId,
    }),
    [
      isMobile,
      open,
      openMobile,
      rootIdOverride,
      setOpen,
      sidebarId,
      toggleSidebar,
    ],
  );

  return (
    <SidebarContext.Provider value={value}>
      <SidebarProviderElement
        data-state={value.state}
        data-mobile-open={openMobile ? 'true' : 'false'}
        style={
          {
            '--sidebar-width': SIDEBAR_WIDTH,
            '--sidebar-width-icon': SIDEBAR_WIDTH_ICON,
            '--sidebar-width-mobile': SIDEBAR_WIDTH_MOBILE,
            ...style,
          } as React.CSSProperties
        }
        {...rest}
      >
        {children}
      </SidebarProviderElement>
    </SidebarContext.Provider>
  );
};

export interface SidebarRootProps extends HTMLStyledProps<'aside'> {
  children?: React.ReactNode;
  side?: 'left' | 'right';
  variant?: 'sidebar' | 'floating' | 'inset';
  collapsible?: 'offcanvas' | 'icon' | 'none';
}

const SidebarRootElement = withContext('aside', 'root');
const SidebarOverlay = withContext('div', 'overlay');

const SidebarRoot = (props: SidebarRootProps) => {
  const {
    children,
    side = 'left',
    variant = 'sidebar',
    collapsible = 'offcanvas',
    id,
    ...rest
  } = props;
  const { isMobile, open, openMobile, setOpenMobile, sidebarId, setRootId } =
    useSidebar();

  // Share a caller-supplied id so the trigger's aria-controls points at it.
  React.useEffect(() => {
    setRootId(id);
    return () => setRootId(undefined);
  }, [id, setRootId]);

  return (
    <>
      <SidebarOverlay
        aria-hidden="true"
        data-mobile-open={openMobile ? 'true' : 'false'}
        onClick={() => setOpenMobile(false)}
      />
      <SidebarRootElement
        id={id ?? sidebarId}
        data-sidebar-root={sidebarId}
        data-side={side}
        data-variant={variant}
        data-collapsible={collapsible}
        // The mobile drawer is always full width; the desktop rail state must
        // not collapse it.
        data-state={isMobile || open ? 'expanded' : 'collapsed'}
        data-mobile-open={openMobile ? 'true' : 'false'}
        {...rest}
      >
        {children}
      </SidebarRootElement>
    </>
  );
};

export interface SidebarInsetProps extends HTMLStyledProps<'main'> {
  children?: React.ReactNode;
}

const SidebarInsetElement = withContext('main', 'inset');

const SidebarInset = (props: SidebarInsetProps) => {
  const { isMobile, openMobile } = useSidebar();

  // While the mobile drawer is open, the page behind it is out of reach.
  return <SidebarInsetElement inert={isMobile && openMobile} {...props} />;
};

export interface SidebarTriggerProps extends HTMLStyledProps<'button'> {
  children?: React.ReactNode;
}

const SidebarTriggerElement = withContext('button', 'trigger');

const SidebarTrigger = (props: SidebarTriggerProps) => {
  const { children, type = 'button', onClick, ...rest } = props;
  const { toggleSidebar, isMobile, openMobile, open, rootId } = useSidebar();

  return (
    <SidebarTriggerElement
      type={type}
      aria-label="Toggle sidebar"
      aria-expanded={isMobile ? openMobile : open}
      aria-controls={rootId}
      onClick={(event) => {
        onClick?.(event);
        toggleSidebar();
      }}
      {...rest}
    >
      {children ?? <PanelLeftIcon aria-hidden="true" />}
    </SidebarTriggerElement>
  );
};

const SidebarHeader = withContext('div', 'header');
const SidebarContent = withContext(ScrollArea, 'content');
const SidebarFooter = withContext('div', 'footer');
const SidebarLabel = withContext('span', 'label');
const SidebarGroup = withContext('div', 'group');
const SidebarGroupLabel = withContext('div', 'groupLabel');
const SidebarGroupAction = withContext('button', 'groupAction');
const SidebarGroupContent = withContext('div', 'groupContent');
const SidebarMenu = withContext('ul', 'menu');
const SidebarMenuItem = withContext('li', 'menuItem');
const SidebarMenuAction = withContext('button', 'menuAction');
const SidebarMenuBadge = withContext('div', 'menuBadge');
const SidebarMenuSub = withContext('ul', 'menuSub');
const SidebarMenuSubItem = withContext('li', 'menuSubItem');
const SidebarMenuSubButton = withContext('a', 'menuSubButton');
const SidebarRailElement = withContext('button', 'rail');

export interface SidebarMenuButtonProps extends HTMLStyledProps<'button'> {
  isActive?: boolean;
  tooltip?: string;
  /** Swap the rendered element, e.g. `render={<NavLink to="/" />}` (Base UI `useRender`). */
  render?: useRender.RenderProp;
}

// `render` is the only element-swap API (ADR-0004), so the button goes through
// Base UI's useRender before Panda adds the slot class.
function MenuButtonElement({
  render,
  ...props
}: useRender.ComponentProps<'button'>) {
  return useRender({ defaultTagName: 'button', render, props });
}

const SidebarMenuButtonElement = withContext(MenuButtonElement, 'menuButton');

const SidebarMenuButton = (props: SidebarMenuButtonProps) => {
  const { isActive, tooltip, title, ...rest } = props;

  return (
    <SidebarMenuButtonElement
      data-active={isActive ? 'true' : undefined}
      title={title ?? tooltip}
      {...rest}
    />
  );
};

export interface SidebarRailProps extends HTMLStyledProps<'button'> {
  children?: React.ReactNode;
}

const SidebarRail = (props: SidebarRailProps) => {
  const { type = 'button', onClick, children, ...rest } = props;
  const { toggleSidebar } = useSidebar();

  return (
    <SidebarRailElement
      type={type}
      aria-label="Toggle sidebar"
      onClick={(event) => {
        onClick?.(event);
        toggleSidebar();
      }}
      {...rest}
    >
      {children}
    </SidebarRailElement>
  );
};

export interface SidebarProps extends SidebarRootProps {
  children?: React.ReactNode;
}

const Component = (props: SidebarProps) => {
  return <SidebarRoot {...props} />;
};

Object.assign(Component, { displayName: 'Sidebar' });

export const Sidebar = Object.assign(Component, {
  Provider: SidebarProvider,
  Root: SidebarRoot,
  Inset: SidebarInset,
  Trigger: SidebarTrigger,
  Header: SidebarHeader,
  Content: SidebarContent,
  Footer: SidebarFooter,
  Group: SidebarGroup,
  GroupLabel: SidebarGroupLabel,
  GroupAction: SidebarGroupAction,
  GroupContent: SidebarGroupContent,
  Menu: SidebarMenu,
  MenuItem: SidebarMenuItem,
  MenuButton: SidebarMenuButton,
  MenuAction: SidebarMenuAction,
  MenuBadge: SidebarMenuBadge,
  MenuSub: SidebarMenuSub,
  MenuSubItem: SidebarMenuSubItem,
  MenuSubButton: SidebarMenuSubButton,
  Rail: SidebarRail,
  // Backward-compatible aliases for the original small sidebar API.
  Item: SidebarMenuItem,
  Label: SidebarLabel,
  Link: SidebarMenuButton,
});
