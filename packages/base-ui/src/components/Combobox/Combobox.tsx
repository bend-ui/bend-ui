import { Combobox as ComboboxPrimitive } from '@base-ui/react/combobox';
import { CheckIcon, ChevronsUpDownIcon } from 'lucide-react';
import { selectDropdown, select } from '@bend-ui/styled-system/recipes';
import { createSlotRecipeContext } from '@bend-ui/styled-system/jsx';
import { Input as StyledInput } from '../Input';
import { itemKey, itemLabel } from '../../internal/itemLabel';

const {
  withRootProvider: withSelectRootProvider,
  withContext: withSelectContext,
} = createSlotRecipeContext(select);
const { withProvider: withDropdownProvider, withContext: withDropdownContext } =
  createSlotRecipeContext(selectDropdown);

const ComboboxRoot = withSelectRootProvider(
  ComboboxPrimitive.Root,
) as unknown as typeof ComboboxPrimitive.Root;

const ComboboxControl = withSelectContext('div', 'control');

const ComboboxInput = ComboboxPrimitive.Input;

const ComboboxTrigger = withSelectContext(ComboboxPrimitive.Trigger, 'trigger');

const ComboboxIcon = withSelectContext(ComboboxPrimitive.Icon, 'indicator');

const ComboboxBackdrop = ComboboxPrimitive.Backdrop;

const ComboboxPortal = ComboboxPrimitive.Portal;

const ComboboxPositioner = withDropdownProvider(
  ComboboxPrimitive.Positioner,
  'positioner',
);

const ComboboxPopup = withDropdownContext(ComboboxPrimitive.Popup, 'content', {
  defaultProps: {
    style: {
      width: 'var(--anchor-width)',
    },
  },
});

const ComboboxArrow = ComboboxPrimitive.Arrow;

const ComboboxList = ComboboxPrimitive.List;

const ComboboxItem = withDropdownContext(ComboboxPrimitive.Item, 'item');

const ComboboxItemText = withDropdownContext('span', 'itemText');

const ComboboxItemIndicator = withDropdownContext(
  ComboboxPrimitive.ItemIndicator,
  'itemIndicator',
);

const ComboboxGroup = withDropdownContext(ComboboxPrimitive.Group, 'itemGroup');

const ComboboxGroupLabel = withDropdownContext(
  ComboboxPrimitive.GroupLabel,
  'itemGroupLabel',
);

const ComboboxSeparator = ComboboxPrimitive.Separator;

export type ComboboxProps<
  Value,
  Multiple extends boolean | undefined = false,
> = Omit<
  ComboboxPrimitive.Root.Props<Value, Multiple>,
  'children' | 'aria-label' | 'aria-labelledby'
> & {
  placeholder?: string;
  'aria-label'?: string;
  'aria-labelledby'?: string;
};

/**
 * Input, trigger and a popup listing `items`; labels come from
 * `itemToStringLabel`, `item.label` or the item itself. Use the parts for
 * groups or custom item content.
 */
const Component = <Value, Multiple extends boolean | undefined = false>(
  props: ComboboxProps<Value, Multiple>,
) => {
  const {
    placeholder,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledby,
    ...rootProps
  } = props;
  const { itemToStringLabel } = rootProps;
  return (
    <ComboboxRoot {...rootProps}>
      <ComboboxControl>
        <ComboboxTrigger>
          <ComboboxInput
            placeholder={placeholder}
            aria-label={ariaLabel}
            aria-labelledby={ariaLabelledby}
            render={(props) => <StyledInput {...props} />}
          />
          <ComboboxIcon>
            <ChevronsUpDownIcon />
          </ComboboxIcon>
        </ComboboxTrigger>
      </ComboboxControl>
      <ComboboxPortal>
        <ComboboxPositioner sideOffset={8}>
          <ComboboxPopup>
            <ComboboxList>
              {(item: Value) => (
                <ComboboxItem key={itemKey(item)} value={item}>
                  <ComboboxItemText>
                    {itemLabel(item, itemToStringLabel)}
                  </ComboboxItemText>
                  <ComboboxItemIndicator>
                    <CheckIcon />
                  </ComboboxItemIndicator>
                </ComboboxItem>
              )}
            </ComboboxList>
          </ComboboxPopup>
        </ComboboxPositioner>
      </ComboboxPortal>
    </ComboboxRoot>
  );
};

Object.assign(Component, { displayName: 'Combobox' });

export const Combobox = Object.assign(Component, {
  Root: ComboboxRoot,
  Input: ComboboxInput,
  Trigger: ComboboxTrigger,
  Icon: ComboboxIcon,
  Backdrop: ComboboxBackdrop,
  Portal: ComboboxPortal,
  Positioner: ComboboxPositioner,
  Popup: ComboboxPopup,
  Arrow: ComboboxArrow,
  List: ComboboxList,
  Item: ComboboxItem,
  ItemText: ComboboxItemText,
  ItemIndicator: ComboboxItemIndicator,
  Group: ComboboxGroup,
  GroupLabel: ComboboxGroupLabel,
  Separator: ComboboxSeparator,
});
