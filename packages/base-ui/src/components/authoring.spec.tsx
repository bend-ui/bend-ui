import { fireEvent, render, screen } from '@testing-library/react';
import { createRef } from 'react';

import { Accordion as AccordionPrimitive } from '@base-ui/react/accordion';
import { Field as FieldPrimitive } from '@base-ui/react/field';
import { Select as SelectPrimitive } from '@base-ui/react/select';
import { Toast as ToastPrimitive } from '@base-ui/react/toast';

import { Accordion } from './Accordion';
import { AlertDialog } from './AlertDialog';
import { Badge } from './Badge';
import { Checkbox } from './Checkbox';
import { Dialog } from './Dialog/Dialog';
import { Field } from './Field';
import { Input } from './Input';
import { Menu } from './Menu';
import { Popover } from './Popover';
import { Select } from './Select';
import { Separator } from './Separator';
import { Sidebar } from './Sidebar';
import { SurfaceProvider } from './SurfaceContext/SurfaceContext';
import { Toast } from './Toast';
import { Toggle } from './Toggle';
import { ToggleGroup } from './ToggleGroup';
import { Tooltip } from './Tooltip';

// ADR-0004: parts author on Panda's generated contexts, carry `data-slot`
// only, and keep Base UI's state callbacks for `className` and `style`.

describe('ADR-0004 authoring', () => {
  it('merges a state className callback with the slot class on Dialog.Popup', () => {
    const className = vi.fn((state: { open: boolean }) =>
      state.open ? 'is-open' : 'is-closed',
    );
    const style = vi.fn(() => ({ outlineWidth: '3px' }));
    const ref = createRef<HTMLDivElement>();
    render(
      <Dialog.Root defaultOpen>
        <Dialog.Portal>
          <Dialog.Positioner>
            <Dialog.Popup className={className} style={style} ref={ref}>
              <Dialog.Title>Settings</Dialog.Title>
            </Dialog.Popup>
          </Dialog.Positioner>
        </Dialog.Portal>
      </Dialog.Root>,
    );

    const popup = screen.getByRole('dialog');
    expect(ref.current).toBe(popup);
    expect(className).toHaveBeenCalled();
    expect(popup.className).toMatch(/Dialog__content/);
    expect(popup.className).toMatch(/is-open/);
    expect(popup.style.outlineWidth).toBe('3px');
    expect(popup.getAttribute('data-slot')).toBe('content');
    expect(popup.hasAttribute('data-part')).toBe(false);
    expect(popup.hasAttribute('bendStateCallbacks')).toBe(false);
  });

  it('keeps string classes and surface callbacks together on Popover.Popup', () => {
    render(
      <SurfaceProvider level="page" colorMode="dark">
        <Popover.Root defaultOpen>
          <Popover.Portal>
            <Popover.Positioner>
              <Popover.Popup className="consumer">Body</Popover.Popup>
            </Popover.Positioner>
          </Popover.Portal>
        </Popover.Root>
      </SurfaceProvider>,
    );

    const popup = screen.getByText('Body');
    expect(popup.className).toMatch(/Popover__content/);
    expect(popup.className).toMatch(/consumer/);
    expect(popup.className).toMatch(/dark/);
    expect(popup.getAttribute('data-surface-level')).toBe('raised');
  });

  it('styles a vertical Separator and keeps Base UI orientation semantics', () => {
    render(
      <Separator
        orientation="vertical"
        className={(state) => `sep-${state.orientation}`}
      />,
    );

    const separator = screen.getByRole('separator');
    expect(separator.getAttribute('aria-orientation')).toBe('vertical');
    expect(separator.className).toMatch(/Separator--orientation_vertical/);
    expect(separator.className).toMatch(/sep-vertical/);
    expect(separator.hasAttribute('primitiveOrientation')).toBe(false);
  });

  it('defaults Separator to horizontal', () => {
    render(<Separator />);
    const separator = screen.getByRole('separator');
    expect(separator.getAttribute('aria-orientation')).toBe('horizontal');
    expect(separator.className).toMatch(/Separator--orientation_horizontal/);
  });

  it('uses data-slot for Field, Input and Checkbox parts', () => {
    const { container } = render(
      <Field.Root>
        <Field.Label>Email</Field.Label>
        <Field.Control />
        <Field.Description>Work address</Field.Description>
      </Field.Root>,
    );

    expect(container.querySelector('[data-part]')).toBeNull();
    expect(screen.getByText('Email').getAttribute('data-slot')).toBe('label');
    expect(
      screen.getByRole('textbox', { name: 'Email' }).getAttribute('data-slot'),
    ).toBe('input');
  });

  it('styles Input.Control standalone with the input slot and state callbacks', () => {
    render(
      <Input.Control
        aria-label="Search"
        size="sm"
        className={() => 'standalone'}
      />,
    );

    const input = screen.getByRole('textbox', { name: 'Search' });
    expect(input.className).toMatch(/Input__input/);
    expect(input.className).toMatch(/standalone/);
    expect(input.getAttribute('size')).toBeNull();
    expect(input.getAttribute('data-slot')).toBe('input');
  });

  it('renders the Checkbox convenience row from context, without data-part', () => {
    const { container } = render(<Checkbox size="lg">Remember me</Checkbox>);

    const label = container.querySelector('label');
    expect(label?.getAttribute('data-slot')).toBe('root');
    expect(label?.className).toMatch(/Checkbox__root--size_lg/);
    expect(screen.getByText('Remember me').className).toMatch(
      /Checkbox__label/,
    );
    const control = screen.getByRole('checkbox', { name: 'Remember me' });
    expect(control.className).toMatch(/Checkbox__control--size_lg/);
    fireEvent.click(control);
    expect(control.getAttribute('data-checked')).toBe('');
  });

  it('maps Badge tone to palette through the recipe provider', () => {
    render(<Badge tone="danger">Failed</Badge>);
    const badge = screen.getByText('Failed');
    expect(badge.className).toMatch(/Badge__root--palette_danger/);
    expect(badge.getAttribute('data-slot')).toBe('root');
    expect(badge.getAttribute('tone')).toBeNull();
  });

  it('renders Toggle with its recipe through styled()', () => {
    render(<Toggle aria-label="Bold" />);
    expect(screen.getByRole('button', { name: 'Bold' }).className).toMatch(
      /Toggle/,
    );
  });

  it('renders Dialog.Trigger as a Button with Button props', () => {
    render(
      <Dialog.Root>
        <Dialog.Trigger variant="primary">Open</Dialog.Trigger>
      </Dialog.Root>,
    );
    const trigger = screen.getByRole('button', { name: 'Open' });
    expect(trigger.className).toMatch(/Button__root/);
    expect(trigger.className).toMatch(/variant_primary/);
  });

  it('emits data-slot on Sidebar parts so the recipe selectors match', () => {
    const { container } = render(
      <Sidebar.Provider defaultOpen={false}>
        <Sidebar collapsible="icon">
          <Sidebar.Header>Header</Sidebar.Header>
          <Sidebar.Footer>Footer</Sidebar.Footer>
        </Sidebar>
      </Sidebar.Provider>,
    );

    expect(container.querySelector('[data-part]')).toBeNull();
    expect(screen.getByText('Header').getAttribute('data-slot')).toBe('header');
    expect(screen.getByText('Footer').getAttribute('data-slot')).toBe('footer');
  });
});

describe('ADR-0004 authoring, composition', () => {
  it('passes ToggleGroup.Item state callbacks through both recipes', () => {
    render(
      <ToggleGroup.Root>
        <ToggleGroup.Item
          value="bold"
          aria-label="Bold"
          className={(state) => (state.pressed ? 'on' : 'off')}
        />
      </ToggleGroup.Root>,
    );
    const item = screen.getByRole('button', { name: 'Bold' });
    expect(item.className).toMatch(/off/);
    expect(item.className).toMatch(/Toggle/);
    expect(item.className).toMatch(/ToggleGroup__item/);
    expect(item.getAttribute('data-slot')).toBe('item');
    fireEvent.click(item);
    expect(item.className).toMatch(/\bon\b/);
  });

  it('renders AlertDialog.Trigger as a Button and keeps its ref', () => {
    const ref = createRef<HTMLButtonElement>();
    render(
      <AlertDialog.Root>
        <AlertDialog.Trigger ref={ref}>Delete</AlertDialog.Trigger>
      </AlertDialog.Root>,
    );
    const trigger = screen.getByRole('button', { name: 'Delete' });
    expect(ref.current).toBe(trigger);
    expect(trigger.className).toMatch(/Button__root/);
  });

  it('exports behavior and unstyled parts as the upstream primitive', () => {
    expect(Select.List).toBe(SelectPrimitive.List);
    expect(Select.Arrow).toBe(SelectPrimitive.Arrow);
    expect(Field.Validity).toBe(FieldPrimitive.Validity);
    expect(Accordion.Header).toBe(AccordionPrimitive.Header);
    expect(Toast.Action).toBe(ToastPrimitive.Action);
  });

  it('merges state callbacks on Tooltip and Menu popups', () => {
    render(
      <>
        <Tooltip.Root defaultOpen>
          <Tooltip.Trigger>Hint</Tooltip.Trigger>
          <Tooltip.Portal>
            <Tooltip.Positioner>
              <Tooltip.Popup className={() => 'tip-state'}>Tip</Tooltip.Popup>
            </Tooltip.Positioner>
          </Tooltip.Portal>
        </Tooltip.Root>
        <Menu.Root defaultOpen>
          <Menu.Portal>
            <Menu.Positioner>
              <Menu.Popup className={() => 'menu-state'}>
                <Menu.Item>Copy</Menu.Item>
              </Menu.Popup>
            </Menu.Positioner>
          </Menu.Portal>
        </Menu.Root>
      </>,
    );
    const tip = screen.getByText('Tip');
    expect(tip.className).toMatch(/Tooltip__content/);
    expect(tip.className).toMatch(/tip-state/);
    const menu = screen.getByRole('menu');
    expect(menu.className).toMatch(/Menu__root/);
    expect(menu.className).toMatch(/menu-state/);
  });

  it('composes Checkbox.Label, Root and Indicator', () => {
    render(
      <Checkbox.Label size="sm">
        <Checkbox.Root size="sm">
          <Checkbox.Indicator />
        </Checkbox.Root>
        Subscribe
      </Checkbox.Label>,
    );
    const control = screen.getByRole('checkbox', { name: 'Subscribe' });
    expect(control.className).toMatch(/Checkbox__control--size_sm/);
    expect(control.closest('label')?.className).toMatch(
      /Checkbox__root--size_sm/,
    );
  });

  it('forwards refs on Toggle, Separator and Input.Control', () => {
    const toggle = createRef<HTMLButtonElement>();
    const separator = createRef<HTMLDivElement>();
    const input = createRef<HTMLInputElement>();
    render(
      <>
        <Toggle aria-label="Italic" ref={toggle} />
        <Separator ref={separator} />
        <Input.Control aria-label="Name" ref={input} />
      </>,
    );
    expect(toggle.current).toBe(screen.getByRole('button', { name: 'Italic' }));
    expect(separator.current).toBe(screen.getByRole('separator'));
    expect(input.current).toBe(screen.getByRole('textbox', { name: 'Name' }));
  });
});

describe('ADR-0004 authoring, triggers with a custom render', () => {
  it('turns style props into a class when render replaces Button', () => {
    render(
      <Dialog.Root>
        <Dialog.Trigger render={<button />} padding="4">
          Custom
        </Dialog.Trigger>
      </Dialog.Root>,
    );
    const trigger = screen.getByRole('button', { name: 'Custom' });
    expect(trigger.getAttribute('padding')).toBeNull();
    expect(trigger.className).toMatch(/p_4/);
  });

  it('turns style props into a class on Popover and Menu triggers too', () => {
    render(
      <>
        <Popover.Root>
          <Popover.Trigger render={<button />} marginTop="2">
            Popover
          </Popover.Trigger>
        </Popover.Root>
        <Menu.Root>
          <Menu.Trigger render={<button />} marginTop="2">
            Menu
          </Menu.Trigger>
        </Menu.Root>
      </>,
    );
    for (const name of ['Popover', 'Menu']) {
      const trigger = screen.getByRole('button', { name });
      expect(trigger.getAttribute('margintop')).toBeNull();
      expect(trigger.className).toMatch(/mt_2/);
    }
  });
});

describe('ADR-0004 authoring, Button props on triggers', () => {
  const buttonOnly = {
    variant: 'primary',
    size: 'sm',
    isRounded: true,
    isLoading: false,
  } as const;
  const leaked = ['variant', 'size', 'isrounded', 'isloading', 'isdisabled'];

  it.each([
    [
      'Dialog',
      (props: object) => (
        <Dialog.Root>
          <Dialog.Trigger {...props}>Open</Dialog.Trigger>
        </Dialog.Root>
      ),
    ],
    [
      'AlertDialog',
      (props: object) => (
        <AlertDialog.Root>
          <AlertDialog.Trigger {...props}>Open</AlertDialog.Trigger>
        </AlertDialog.Root>
      ),
    ],
    [
      'Popover',
      (props: object) => (
        <Popover.Root>
          <Popover.Trigger {...props}>Open</Popover.Trigger>
        </Popover.Root>
      ),
    ],
    [
      'Menu',
      (props: object) => (
        <Menu.Root>
          <Menu.Trigger {...props}>Open</Menu.Trigger>
        </Menu.Root>
      ),
    ],
  ])('%s.Trigger', (_name, renderTrigger) => {
    // Default render: Button reads the props as its variants.
    const { unmount } = render(renderTrigger({ ...buttonOnly }));
    const button = screen.getByRole('button', { name: 'Open' });
    expect(button.className).toMatch(/Button__root/);
    expect(button.className).toMatch(/variant_primary/);
    expect(button.className).toMatch(/size_sm/);
    for (const name of leaked) expect(button.hasAttribute(name)).toBe(false);
    unmount();

    // Custom render: the props have no meaning and must not reach the DOM.
    render(
      renderTrigger({ ...buttonOnly, isDisabled: true, render: <button /> }),
    );
    const custom = screen.getByRole('button', { name: 'Open' });
    expect(custom.className).not.toMatch(/Button__root/);
    for (const name of leaked) expect(custom.hasAttribute(name)).toBe(false);
    // isDisabled becomes Base UI's own disabled.
    expect(custom.hasAttribute('disabled')).toBe(true);
  });
});

describe('ADR-0004 authoring, Sidebar render prop', () => {
  it('swaps the menu button element through render instead of asChild', () => {
    render(
      <Sidebar.Provider>
        <Sidebar>
          <Sidebar.MenuButton render={<a href="/home" />} tooltip="Home">
            <Sidebar.Label>Home</Sidebar.Label>
          </Sidebar.MenuButton>
        </Sidebar>
      </Sidebar.Provider>,
    );
    const link = screen.getByRole('link', { name: 'Home' });
    expect(link.tagName).toBe('A');
    expect(link.getAttribute('href')).toBe('/home');
    expect(link.getAttribute('data-slot')).toBe('menuButton');
    expect(link.className).toMatch(/Sidebar__menuButton/);
    expect(screen.queryByRole('button')).toBeNull();
  });
});

describe('ADR-0004 authoring, trigger state callbacks', () => {
  it('resolves a className callback on Dialog.Trigger against open state', () => {
    render(
      <Dialog.Root>
        <Dialog.Trigger
          className={(state) =>
            state.open ? 'trigger-open' : 'trigger-closed'
          }
        >
          Open
        </Dialog.Trigger>
      </Dialog.Root>,
    );
    const trigger = screen.getByRole('button', { name: 'Open' });
    expect(trigger.className).toMatch(/trigger-closed/);
    expect(trigger.className).toMatch(/Button__root/);
    fireEvent.click(trigger);
    expect(trigger.className).toMatch(/trigger-open/);
  });
});
