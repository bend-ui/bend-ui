'use client';
import * as React from 'react';

import { createSlotRecipeContext } from '@bend-ui/styled-system/jsx';
import { card } from '@bend-ui/styled-system/recipes';
import {
  contextualSurfaceProps,
  SurfaceScopeProvider,
  useSurfaceScope,
  type SurfaceLevel,
} from '../SurfaceContext/SurfaceContext';

const { withProvider, withContext } = createSlotRecipeContext(card);

const StyledRoot = withProvider('div', 'root');
export type CardProps = React.ComponentProps<typeof StyledRoot> & {
  contextual?: boolean;
  surfaceLevel?: SurfaceLevel;
};
const Root = React.forwardRef<HTMLDivElement, CardProps>(function CardRoot(
  { contextual = false, surfaceLevel, ...props },
  ref,
) {
  const enabled = contextual || surfaceLevel !== undefined;
  const scope = useSurfaceScope(surfaceLevel, enabled);
  const surfaceProps = enabled ? contextualSurfaceProps(scope, props) : {};
  return (
    <SurfaceScopeProvider scope={enabled ? scope : null}>
      <StyledRoot
        {...props}
        {...surfaceProps}
        className={
          (surfaceProps.className as string | undefined) ?? props.className
        }
        style={
          (surfaceProps.style as React.CSSProperties | undefined) ?? props.style
        }
        ref={ref}
      />
    </SurfaceScopeProvider>
  );
});
const Header = withContext('div', 'header');
const Body = withContext('div', 'body');
const Footer = withContext('div', 'footer');
const Title = withContext('h3', 'title');
const Description = withContext('div', 'description');
const Section = withContext('div', 'section');

export const Card = Object.assign(Root, {
  Root,
  Header,
  Body,
  Footer,
  Title,
  Description,
  Section,
});
