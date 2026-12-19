import { render, screen } from '@testing-library/react';

import { ScrollArea } from './ScrollArea';

describe('ScrollArea', () => {
  it('renders its children inside the viewport content', () => {
    const { container } = render(
      <ScrollArea>
        <p>Row 1</p>
        <p>Row 2</p>
      </ScrollArea>,
    );

    const viewport = container.querySelector('.ScrollArea__viewport');
    const content = container.querySelector('.ScrollArea__content');
    expect(viewport).toBeTruthy();
    expect(content).toBeTruthy();
    expect(viewport?.contains(content)).toBe(true);
    expect(content?.contains(screen.getByText('Row 1'))).toBe(true);
    expect(content?.contains(screen.getByText('Row 2'))).toBe(true);
  });

  it('applies the root slot class and forwards root props', () => {
    render(
      <ScrollArea
        aria-label="Notifications"
        data-testid="scroll-area"
        style={{ height: '100px' }}
      >
        <p>Notification</p>
      </ScrollArea>,
    );

    const root = screen.getByTestId('scroll-area');
    expect(root.className).toMatch(/ScrollArea__root/);
    expect(root.getAttribute('aria-label')).toBe('Notifications');
    expect(root.style.height).toBe('100px');
  });

  it('supports composing the parts directly', () => {
    const { container } = render(
      <ScrollArea.Root>
        <ScrollArea.Viewport>
          <ScrollArea.Content>Composed content</ScrollArea.Content>
        </ScrollArea.Viewport>
        <ScrollArea.Scrollbar keepMounted>
          <ScrollArea.Thumb />
        </ScrollArea.Scrollbar>
      </ScrollArea.Root>,
    );

    expect(screen.getByText('Composed content')).toBeTruthy();
    expect(container.querySelector('.ScrollArea__scrollbar')).toBeTruthy();
    expect(container.querySelector('.ScrollArea__thumb')).toBeTruthy();
  });
});
