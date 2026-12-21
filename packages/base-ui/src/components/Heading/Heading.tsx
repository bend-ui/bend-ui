import { useRender } from '@base-ui/react/use-render';
import { css, cx } from '@bend-ui/styled-system/css';
import { splitCssProps } from '@bend-ui/styled-system/jsx';
import { text, type TextVariantProps } from '@bend-ui/styled-system/recipes';
import type { HTMLStyledProps } from '@bend-ui/styled-system/types';

export interface HeadingProps
  extends Omit<HTMLStyledProps<'h2'>, 'as'>, TextVariantProps {
  /**
   * Swap the rendered element, e.g. `render={<h1 />}` for the page title
   * (Base UI `useRender`). Renders an `<h2>` by default.
   */
  render?: useRender.RenderProp;
  /** Removed: use `render` (ADR-0004 rule 6). */
  as?: never;
}

export const Heading = (props: HeadingProps) => {
  const [variantProps, remainingProps] = text.splitVariantProps(props);
  const [styleProps, elementProps] = splitCssProps(remainingProps);
  const { render, className, ...rest } = elementProps;
  return useRender({
    defaultTagName: 'h2',
    render,
    props: {
      ...rest,
      className: cx(text(variantProps), css(styleProps), className),
    },
  });
};

Heading.displayName = 'Heading';
