import { render, screen } from '@testing-library/react';

import { Avatar } from './Avatar';

describe('Avatar', () => {
  it('shows the fallback while no image has loaded', () => {
    render(<Avatar alt="Lena Torres" fallback="LT" src="/lena.jpg" />);

    expect(screen.getByText('LT')).toBeTruthy();
    // jsdom never loads images, so Base UI keeps the image unmounted.
    expect(screen.queryByRole('img')).toBeNull();
  });

  it('shows the fallback when no src is given', () => {
    render(<Avatar fallback="AS" />);

    expect(screen.getByText('AS')).toBeTruthy();
  });

  it('applies the recipe slot classes without forwarding variants to the DOM', () => {
    const { container } = render(
      <Avatar data-testid="avatar" fallback="NP" size="lg" />,
    );

    const root = screen.getByTestId('avatar');
    expect(root.getAttribute('size')).toBeNull();
    expect(root.className).toMatch(/Avatar__root/);
    expect(root.className).toMatch(/size_lg/);
    expect(container.querySelector('.Avatar__fallback')).toBeTruthy();
  });

  it('rounds the root by shape and keeps consumer styles', () => {
    render(
      <>
        <Avatar data-testid="circle" fallback="MC" />
        <Avatar
          data-testid="square"
          fallback="OB"
          shape="square"
          style={{ margin: '4px' }}
        />
      </>,
    );

    expect(screen.getByTestId('circle').style.borderRadius).toBe('9999px');
    const square = screen.getByTestId('square');
    expect(square.style.borderRadius).toBe('8px');
    expect(square.style.margin).toBe('4px');
  });

  it('supports composing the parts directly', () => {
    render(
      <Avatar.Root data-testid="composed" size="sm">
        <Avatar.Image alt="Priya Shah" src="/priya.jpg" />
        <Avatar.Fallback>PS</Avatar.Fallback>
      </Avatar.Root>,
    );

    expect(screen.getByTestId('composed').className).toMatch(/size_sm/);
    expect(screen.getByText('PS')).toBeTruthy();
  });
});
