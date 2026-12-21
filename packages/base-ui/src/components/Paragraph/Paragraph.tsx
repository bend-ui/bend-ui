import { Text, type TextProps } from '../Text';

export type ParagraphProps = TextProps;

/** Text that renders a `<p>`. Pass `render` to swap the element. */
export const Paragraph = ({ render, ...props }: ParagraphProps) => (
  <Text render={render ?? <p />} {...props} />
);

Paragraph.displayName = 'Paragraph';
