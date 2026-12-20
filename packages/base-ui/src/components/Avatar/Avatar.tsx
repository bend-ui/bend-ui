import { Avatar as AvatarPrimitive } from '@base-ui/react/avatar';
import { avatar, AvatarVariantProps } from '@bend-ui/styled-system/recipes';
import { createSlotRecipeContext } from '@bend-ui/styled-system/jsx';
import type { ReactNode } from 'react';

export type AvatarRootProps = AvatarPrimitive.Root.Props & AvatarVariantProps;

const { withProvider, withContext } = createSlotRecipeContext(avatar);

const AvatarRoot = withProvider(AvatarPrimitive.Root, 'root');

const AvatarImage = withContext(AvatarPrimitive.Image, 'image');

const AvatarFallback = withContext(AvatarPrimitive.Fallback, 'fallback');

export interface AvatarProps extends AvatarRootProps {
  alt?: string;
  fallback?: ReactNode;
  shape?: 'circle' | 'square';
  src?: string;
}

const Component = (props: AvatarProps) => {
  const { alt = '', fallback, shape = 'circle', src, style, ...rest } = props;
  return (
    <AvatarRoot
      style={{
        borderRadius: shape === 'circle' ? '9999px' : '8px',
        ...style,
      }}
      {...rest}
    >
      <AvatarImage alt={alt} src={src} />
      <AvatarFallback>{fallback}</AvatarFallback>
    </AvatarRoot>
  );
};

Object.assign(Component, { displayName: 'Avatar' });

export const Avatar = Object.assign(Component, {
  Root: AvatarRoot,
  Image: AvatarImage,
  Fallback: AvatarFallback,
});
