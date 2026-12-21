import * as React from 'react';
import { Field as FieldPrimitive } from '@base-ui/react/field';
import { formField } from '@bend-ui/styled-system/recipes';
import { Input, type InputProps } from '../Input';
import {
  createSlotRecipeContext,
  type HTMLStyledProps,
} from '@bend-ui/styled-system/jsx';

export type FieldRootProps = FieldPrimitive.Root.Props;
const { withProvider, withContext } = createSlotRecipeContext(formField);

const FieldRoot = withProvider(FieldPrimitive.Root, 'root');

export type FieldLabelProps = FieldPrimitive.Label.Props;
const FieldLabel = withContext(FieldPrimitive.Label, 'label');

export type FieldControlProps = InputProps;
const FieldControl = (props: FieldControlProps) => <Input {...props} />;

export type FieldErrorProps = FieldPrimitive.Error.Props;
const FieldError = withContext(FieldPrimitive.Error, 'error');

export type FieldDescriptionProps = FieldPrimitive.Description.Props;
const FieldDescription = withContext(FieldPrimitive.Description, 'description');

export type FieldHelperProps = HTMLStyledProps<'div'>;
const FieldHelper = withContext('div', 'helper');

export type FieldValidityProps = FieldPrimitive.Validity.Props;
// Behavior part: renders no element of its own, so it is exported unwrapped.
const FieldValidity = FieldPrimitive.Validity;

const Component = (props: FieldRootProps) => <FieldRoot {...props} />;

export const Field = Object.assign(Component, {
  Root: FieldRoot,
  Label: FieldLabel,
  Control: FieldControl,
  Error: FieldError,
  Description: FieldDescription,
  Helper: FieldHelper,
  Validity: FieldValidity,
});
