import { Accordion as AccordionPrimitive } from '@base-ui/react/accordion';
import {
  accordion,
  AccordionVariantProps,
} from '@bend-ui/styled-system/recipes';
import {
  Box,
  createSlotRecipeContext,
  type HTMLStyledProps,
} from '@bend-ui/styled-system/jsx';
import { LucideChevronDown } from 'lucide-react';
import type { Assign } from '@bend-ui/styled-system/types';

export interface AccordionRootProps extends Assign<
  AccordionPrimitive.Root.Props,
  HTMLStyledProps<'div'>
> {
  children?: React.ReactNode;
  attached?: AccordionVariantProps['attached'];
}

const { withProvider, withContext } = createSlotRecipeContext(accordion);

const AccordionRoot = withProvider(
  AccordionPrimitive.Root,
  'root',
) as unknown as React.ComponentType<AccordionRootProps>;

export interface AccordionItemProps extends Assign<
  AccordionPrimitive.Item.Props,
  HTMLStyledProps<'button'>
> {
  children?: React.ReactNode;
}

const AccordionItem = withContext(AccordionPrimitive.Item, 'item');

export interface AccordionHeaderProps extends AccordionPrimitive.Header.Props {
  children?: React.ReactNode;
}

// Unstyled part: the recipe has no header slot, so it is exported unwrapped.
const AccordionHeader = AccordionPrimitive.Header;

export interface AccordionTriggerProps extends Assign<
  AccordionPrimitive.Trigger.Props,
  HTMLStyledProps<'button'>
> {
  children?: React.ReactNode;
}

const AccordionTrigger = withContext(AccordionPrimitive.Trigger, 'trigger');

export interface AccordionItemIndicatorProps extends HTMLStyledProps<'div'> {
  children?: React.ReactNode;
}

const AccordionIndicator = withContext((props: AccordionItemIndicatorProps) => {
  return (
    <Box {...props}>
      <LucideChevronDown />
    </Box>
  );
}, 'indicator');

export interface AccordionPanelProps extends Assign<
  AccordionPrimitive.Panel.Props,
  HTMLStyledProps<'div'>
> {
  children: React.ReactNode;
}

const AccordionPanel = withContext(AccordionPrimitive.Panel, 'content');

export type AccordionProps = AccordionRootProps;

const Component = (props: AccordionProps) => <AccordionRoot {...props} />;

export const Accordion = Object.assign(Component, {
  Root: AccordionRoot,
  Item: AccordionItem,
  Header: AccordionHeader,
  Trigger: AccordionTrigger,
  Indicator: AccordionIndicator,
  Panel: AccordionPanel,
});
