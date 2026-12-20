import { badge, type BadgeVariantProps } from '@bend-ui/styled-system/recipes';
import {
  createSlotRecipeContext,
  type HTMLStyledProps,
} from '@bend-ui/styled-system/jsx';
import type { Assign } from '@bend-ui/styled-system/types';

const { withProvider } = createSlotRecipeContext(badge);

const BadgeRoot = withProvider('span', 'root');

export interface BadgeProps extends Assign<
  HTMLStyledProps<'span'>,
  BadgeVariantProps
> {
  tone?: 'neutral' | 'success' | 'warning' | 'danger' | 'info';
}

const tonePalette: Record<
  NonNullable<BadgeProps['tone']>,
  BadgeProps['palette']
> = {
  neutral: 'default',
  success: 'success',
  warning: 'warning',
  danger: 'danger',
  info: 'info',
};

const Component = (props: BadgeProps) => {
  const { tone, palette, ...rest } = props;
  return (
    <BadgeRoot
      {...rest}
      palette={palette ?? (tone ? tonePalette[tone] : undefined)}
    />
  );
};

Component.displayName = 'Badge';

export const Badge = Object.assign(Component, {
  Root: Component,
});
