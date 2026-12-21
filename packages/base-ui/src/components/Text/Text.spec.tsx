import { render, screen } from '@testing-library/react';
import { createRef } from 'react';

import { Heading } from '../Heading';
import { Paragraph } from '../Paragraph';
import { Text } from './Text';

// ADR-0004 rule 6: `render` is the only element-swap API.
describe('Text, Heading and Paragraph', () => {
  it('render a span, an h2 and a p by default', () => {
    render(
      <>
        <Text>Body</Text>
        <Heading>Title</Heading>
        <Paragraph>Copy</Paragraph>
      </>,
    );
    expect(screen.getByText('Body').tagName).toBe('SPAN');
    expect(screen.getByRole('heading', { level: 2 }).textContent).toBe('Title');
    expect(screen.getByText('Copy').tagName).toBe('P');
  });

  it('swap the element through render and keep classes, props and refs', () => {
    const ref = createRef<HTMLHeadingElement>();
    render(
      <>
        <Text
          render={<label htmlFor="email" className="own" />}
          color="text.weak"
          className="extra"
          data-testid="text"
        >
          Email
        </Text>
        <Heading render={<h1 />} ref={ref}>
          Page
        </Heading>
        <Paragraph render={<div />}>Block</Paragraph>
      </>,
    );
    const label = screen.getByTestId('text');
    expect(label.tagName).toBe('LABEL');
    expect(label.getAttribute('for')).toBe('email');
    expect(label.className).toMatch(/\bown\b/);
    expect(label.className).toMatch(/\bextra\b/);
    expect(label.className).toMatch(/c_text\.weak/);
    expect(label.hasAttribute('color')).toBe(false);

    const heading = screen.getByRole('heading', { level: 1 });
    expect(ref.current).toBe(heading);
    expect(screen.getByText('Block').tagName).toBe('DIV');
  });

  it('reject the removed `as` prop at the type level', () => {
    // @ts-expect-error `as` was removed in favour of `render`.
    const text = <Text as="p">Old</Text>;
    // @ts-expect-error `as` was removed in favour of `render`.
    const heading = <Heading as="h1">Old</Heading>;
    expect(text).toBeTruthy();
    expect(heading).toBeTruthy();
  });
});
