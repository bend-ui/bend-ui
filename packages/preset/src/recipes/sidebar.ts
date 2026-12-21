import { defineSlotRecipe, type SystemStyleObject } from '@pandacss/dev';

// Collapsed icon rail. Each rule sits on its own slot and is scoped to the
// sidebar root, so it never reaches other components' parts that share a
// slot name (a Button's `label`, a ScrollArea's `content`). The scope stops at
// any nested sidebar root, so a sidebar inside a collapsed one keeps its own
// state: only the nearest root decides.
const iconCollapsed =
  '@scope ([data-sidebar-root][data-collapsible="icon"][data-state="collapsed"]) to ([data-sidebar-root])';
// Browsers without `@scope` drop that block. They get the older descendant
// rule instead, so a standalone collapsed rail still hides its text (a sidebar
// nested in a collapsed one then follows the outer one, as before). Chrome
// 118–147 has `@scope` but not `at-rule()`, so it applies both; accepted.
// `at-rule()` is unknown to those browsers, so `not at-rule(...)` is true there.
const withoutScope = '@supports not at-rule(@scope)';
const iconCollapsedDescendant =
  '[data-collapsible="icon"][data-state="collapsed"] &';
const whenIconCollapsed = (styles: SystemStyleObject): SystemStyleObject => ({
  [iconCollapsed]: styles,
  [withoutScope]: { [iconCollapsedDescendant]: styles },
});
const collapsedAway = {
  opacity: '0',
  width: '0',
  overflow: 'hidden',
  pointerEvents: 'none',
};
// Text (labels, group labels, badges) stays in the accessibility tree: a menu
// button's label is often its only accessible name.
const fadedWhenIconCollapsed = whenIconCollapsed(collapsedAway);
// Controls and regions that may hold controls (MenuAction, Footer) must also
// leave the tab order.
const hiddenWhenIconCollapsed = whenIconCollapsed({
  ...collapsedAway,
  visibility: 'hidden',
});
const paddedWhenIconCollapsed = whenIconCollapsed({ paddingInline: '2' });

export const sidebarRecipe = defineSlotRecipe({
  className: 'Sidebar',
  slots: [
    'provider',
    'root',
    'overlay',
    'inset',
    'trigger',
    'header',
    'content',
    'footer',
    'group',
    'groupLabel',
    'groupAction',
    'groupContent',
    'label',
    'menu',
    'menuItem',
    'menuButton',
    'menuAction',
    'menuBadge',
    'menuSub',
    'menuSubItem',
    'menuSubButton',
    'rail',
  ],
  base: {
    provider: {
      display: 'flex',
      minHeight: '100vh',
      width: '100%',
      backgroundColor: 'bg.page',
      color: 'text',
      position: 'relative',
      // `clip`, unlike `hidden`, does not create a scroll container, so the
      // sticky root and any sticky inset header still stick to the viewport.
      overflowX: 'clip',
    },
    root: {
      display: 'flex',
      flexDirection: 'column',
      flexShrink: '0',
      position: 'sticky',
      top: '0',
      alignSelf: 'flex-start',
      width: 'var(--sidebar-width)',
      height: '100dvh',
      backgroundColor: 'bg.raised',
      borderRight: 'weak',
      transitionProperty: 'width, transform, visibility',
      transitionDuration: 'normal',
      transitionTimingFunction: 'default',
      zIndex: '10',
      '&[data-side="right"]': {
        borderRight: '0',
        borderLeft: 'weak',
        order: '2',
      },
      '&[data-collapsible="icon"][data-state="collapsed"]': {
        width: 'var(--sidebar-width-icon)',
      },
      '&[data-collapsible="offcanvas"][data-state="collapsed"]': {
        width: '0',
        transform: 'translateX(-100%)',
      },
      '&[data-side="right"][data-collapsible="offcanvas"][data-state="collapsed"]':
        {
          transform: 'translateX(100%)',
        },
      '@media (max-width: 767px)': {
        position: 'fixed',
        insetBlock: '0',
        left: '0',
        width: 'var(--sidebar-width-mobile)',
        maxWidth: 'calc(100vw - 2rem)',
        height: '100dvh',
        boxShadow: 'overlay',
        transform: 'translateX(-100%)',
        // Hidden, not just translated: a closed drawer must leave the tab
        // order and the accessibility tree, and must not leak its shadow.
        visibility: 'hidden',
        overscrollBehavior: 'contain',
        '&[data-mobile-open="true"]': {
          transform: 'translateX(0)',
          visibility: 'visible',
          // Opening flips visibility at once so focus can move in on the
          // first frame; closing keeps it until the slide-out finishes.
          transitionProperty: 'width, transform',
        },
        '&[data-side="right"]': {
          left: 'auto',
          right: '0',
          transform: 'translateX(100%)',
        },
        '&[data-side="right"][data-mobile-open="true"]': {
          transform: 'translateX(0)',
        },
      },
    },
    overlay: {
      display: 'none',
      '@media (max-width: 767px)': {
        position: 'fixed',
        inset: '0',
        backgroundColor: 'bg.inverse/48',
        opacity: '0',
        pointerEvents: 'none',
        transitionProperty: 'opacity',
        transitionDuration: 'normal',
        zIndex: '9',
        '&[data-mobile-open="true"]': {
          display: 'block',
          opacity: '1',
          pointerEvents: 'auto',
        },
      },
    },
    inset: {
      flex: '1',
      minWidth: '0',
      backgroundColor: 'bg.page',
    },
    trigger: {
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      width: '10',
      height: '10',
      margin: '3',
      borderRadius: 'md',
      color: 'text.weak',
      backgroundColor: 'transparent',
      border: '0',
      cursor: 'pointer',
      transitionProperty: 'background-color, color, transform',
      transitionDuration: 'fast',
      _hover: {
        color: 'text',
        backgroundColor: 'fill.hover',
      },
      _active: {
        transform: 'scale(0.96)',
      },
      _focusVisible: {
        outline: '2px solid',
        outlineColor: 'stroke.focus',
        outlineOffset: '2px',
      },
      '& > svg': {
        width: '5',
        height: '5',
      },
    },
    header: {
      ...paddedWhenIconCollapsed,
      display: 'flex',
      alignItems: 'center',
      minHeight: '12',
      flexShrink: '0',
      padding: 'md',
      fontWeight: 'semibold',
      whiteSpace: 'nowrap',
    },
    content: {
      ...paddedWhenIconCollapsed,
      flex: '1',
      minHeight: '0',
      padding: 'md',
    },
    footer: {
      ...hiddenWhenIconCollapsed,
      flexShrink: '0',
      padding: 'md',
      color: 'text.weak',
      fontSize: 'sm',
      whiteSpace: 'nowrap',
      transitionProperty: 'opacity, width',
      transitionDuration: 'fast',
    },
    group: {
      position: 'relative',
      display: 'flex',
      flexDirection: 'column',
      gap: '1',
      paddingBlock: '1',
    },
    groupLabel: {
      ...fadedWhenIconCollapsed,
      display: 'flex',
      alignItems: 'center',
      minHeight: '8',
      paddingInline: '2',
      color: 'text.weak',
      fontSize: 'xs',
      fontWeight: 'semibold',
      textTransform: 'uppercase',
      whiteSpace: 'nowrap',
      transitionProperty: 'opacity, width',
      transitionDuration: 'fast',
    },
    groupAction: {
      position: 'absolute',
      top: '1',
      right: '1',
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      width: '8',
      height: '8',
      borderRadius: 'md',
      border: '0',
      backgroundColor: 'transparent',
      color: 'text.weak',
      cursor: 'pointer',
      _hover: {
        color: 'text',
        backgroundColor: 'fill.hover',
      },
    },
    groupContent: {
      display: 'flex',
      flexDirection: 'column',
      gap: '1',
    },
    label: {
      ...fadedWhenIconCollapsed,
      minWidth: '0',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      transitionProperty: 'opacity, width',
      transitionDuration: 'fast',
    },
    menu: {
      display: 'flex',
      flexDirection: 'column',
      gap: '1',
      margin: '0',
      padding: '0',
      listStyle: 'none',
    },
    menuItem: {
      position: 'relative',
    },
    menuButton: {
      display: 'flex',
      alignItems: 'center',
      gap: '2',
      width: '100%',
      minHeight: '10',
      paddingInline: '2',
      borderRadius: 'md',
      color: 'text.weak',
      textDecoration: 'none',
      whiteSpace: 'nowrap',
      border: '0',
      backgroundColor: 'transparent',
      fontSize: 'sm',
      fontWeight: 'medium',
      cursor: 'pointer',
      transitionProperty: 'background-color, color, transform',
      transitionDuration: 'fast',
      _hover: {
        color: 'text',
        backgroundColor: 'fill.hover',
      },
      _active: {
        transform: 'scale(0.96)',
      },
      _focusVisible: {
        outline: '2px solid',
        outlineColor: 'stroke.focus',
        outlineOffset: '2px',
      },
      '&[data-active="true"], &[aria-current="page"], &.active': {
        color: 'text',
        backgroundColor: 'fill.hover',
      },
      '& > svg': {
        width: '4',
        height: '4',
        flexShrink: '0',
      },
    },
    menuAction: {
      ...hiddenWhenIconCollapsed,
      position: 'absolute',
      top: '1',
      right: '1',
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      width: '8',
      height: '8',
      borderRadius: 'md',
      border: '0',
      backgroundColor: 'transparent',
      color: 'text.weak',
      cursor: 'pointer',
      transitionProperty: 'opacity, background-color, color',
      transitionDuration: 'fast',
      _hover: {
        color: 'text',
        backgroundColor: 'fill.hover',
      },
    },
    menuBadge: {
      ...fadedWhenIconCollapsed,
      marginLeft: 'auto',
      minWidth: '6',
      borderRadius: 'full',
      paddingInline: '2',
      color: 'text.weak',
      fontSize: 'xs',
      fontWeight: 'semibold',
      textAlign: 'center',
      transitionProperty: 'opacity, width',
      transitionDuration: 'fast',
    },
    menuSub: {
      margin: '0',
      marginInlineStart: '2',
      padding: '0',
      paddingInlineStart: '2',
      listStyle: 'none',
      borderInlineStart: 'weak',
    },
    menuSubItem: {
      position: 'relative',
    },
    menuSubButton: {
      display: 'flex',
      alignItems: 'center',
      minHeight: '8',
      paddingInline: '2',
      borderRadius: 'md',
      color: 'text.weak',
      textDecoration: 'none',
      fontSize: 'sm',
      transitionProperty: 'background-color, color',
      transitionDuration: 'fast',
      _hover: {
        color: 'text',
        backgroundColor: 'fill.hover',
      },
      _focusVisible: {
        outline: '2px solid',
        outlineColor: 'stroke.focus',
        outlineOffset: '2px',
      },
      // Weight as well as fill, so the current page never relies on color.
      '&[data-active="true"], &[aria-current="page"]': {
        color: 'text',
        backgroundColor: 'fill.hover',
        fontWeight: 'semibold',
      },
    },
    rail: {
      position: 'absolute',
      top: '0',
      right: '-2',
      width: '4',
      height: '100%',
      border: '0',
      backgroundColor: 'transparent',
      cursor: 'col-resize',
      _after: {
        content: '""',
        position: 'absolute',
        top: '0',
        bottom: '0',
        left: '50%',
        width: '1px',
        backgroundColor: 'transparent',
      },
      _hover: {
        _after: {
          backgroundColor: 'stroke.weak',
        },
      },
      '@media (max-width: 767px)': {
        display: 'none',
      },
    },
  },
});
