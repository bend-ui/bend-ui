import { fireEvent, render, screen } from '@testing-library/react';
import { createRef } from 'react';

import { Badge } from './Badge';
import { Checkbox } from './Checkbox';
import { Dialog } from './Dialog/Dialog';
import { Field } from './Field';
import { Input } from './Input';
import { Popover } from './Popover';
import { Separator } from './Separator';
import { Sidebar } from './Sidebar';
import { SurfaceProvider } from './SurfaceContext/SurfaceContext';
import { Toggle } from './Toggle';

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
