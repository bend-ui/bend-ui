import { useRender } from '@base-ui/react/use-render';
import { css, cx } from '@bend-ui/styled-system/css';
import { splitCssProps } from '@bend-ui/styled-system/jsx';
import { text, type TextVariantProps } from '@bend-ui/styled-system/recipes';
import type { HTMLStyledProps } from '@bend-ui/styled-system/types';

export interface TextProps
  extends Omit<HTMLStyledProps<'span'>, 'as'>, TextVariantProps {
  /**
   * Swap the rendered element, e.g. `render={<p />}` or
   * `render={<label htmlFor="email" />}` (Base UI `useRender`). Renders a
   * `<span>` by default.
   */
  render?: useRender.RenderProp;
  /** Removed: use `render` (ADR-0004 rule 6). */
  as?: never;
}

export const Text = (props: TextProps) => {
  const [variantProps, remainingProps] = text.splitVariantProps(props);
  const [styleProps, elementProps] = splitCssProps(remainingProps);
  const { render, className, ...rest } = elementProps;
  return useRender({
    defaultTagName: 'span',
    render,
    props: {
      ...rest,
      className: cx(text(variantProps), css(styleProps), className),
    },
  });
};

Text.displayName = 'Text';
