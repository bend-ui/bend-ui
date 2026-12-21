# Base UI composition with Panda v2

BEN-33 validated the generated Panda contexts against Panda CSS 2.2.0 and Base
UI 1.6.0. ADR-0004 makes them the only authoring layer (Panda 2.6 or later): keep
the generated contexts and Base UI's native composition model (ADR-0001), with no
Bend wrapper on top.

## Context choices

| Boundary              | Context                                                         | Responsibility                                                                                                              |
| --------------------- | --------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Single recipe         | `styled(Component, recipe)`, or `createRecipeContext(recipe).withContext(Component)` when a group sets defaults | Apply one recipe and forward refs. The context adds `PropsProvider` defaults.                                 |
| Styled compound root  | `createSlotRecipeContext(recipe).withProvider(Component, slot)` | Consume variant props, style the root and provide styles to descendants. Button uses this.                                  |
| Non-DOM compound root | `createSlotRecipeContext(recipe).withRootProvider(Component)`   | Preserve upstream state/control props while providing slot styles without adding a DOM wrapper. Select and Dialog use this. |
| Compound part         | `withContext(Component, slot)`                                  | Read the nearest provider, apply its slot classes and forward the ref.                                                      |

Import both native context factories from `@bend-ui/styled-system/jsx`. Plain
layout parts pass a tag name (`withContext('div', 'positioner')`). Behavior and
unstyled parts (Portal, Select's List and Arrow, Field's Validity) are exported as
the upstream primitive, unwrapped. Every slot part emits `data-slot`, the only
part attribute; nothing sets `data-part` by hand.

The legacy `withRecipe` / `withParts` / `bend` / `createRecipeContext` helpers are
no longer exported from `@bend-ui/core` or `@bend-ui/base-ui/utils`. They live only
in `packages/ark-ui/src/utils/legacy-factory.tsx` for the frozen Ark adapter. The
`createCompoundComponent` / `createButton` helpers in `@bend-ui/core` are likewise
kept only for Ark and are not used for new work.

### State callbacks

Base UI lets `className` and `style` be functions of component state, while
Panda merges `className` with `cx()`, which keeps only strings. Wrap such a part
with the internal helper:

```tsx
import { withStateClassName } from '../../internal/state-class-name';

const Popup = withStateClassName(DialogPrimitive.Popup, (Bridge) =>
  withContext(Bridge, 'content'),
);
```

The helper carries callbacks past the Panda wrapper and resolves them inside the
primitive after the slot class is known. It is not exported. Dialog, Popover,
Menu and Tooltip popups, Input's controls, Separator, Toggle and ToggleGroup's
item use it.

## Prop ownership and composition

- Recipe variants belong to the provider. Button's `size` reaches Label and Icon
  through context and is consumed before rendering the DOM. Dialog's `size`
  belongs on `Dialog.Root` and styles the portalled Popup.
- Style props such as `padding` become classes. Native component props and
  event handlers remain upstream-owned. Use `forwardProps` for names that
  collide with style props or slot variants.
- For example, `withContext(RenderButton, { forwardProps: ['translate'] })`
  preserves HTML `translate="no"`. Put CSS translation in
  `css={{ translate: '1px' }}`. A slot provider with a boolean `disabled` variant
  uses `forwardProps: ['disabled']` to retain Base UI's disabled behavior as well
  as its slot styles.
- `forwardProps` behaves differently on `styled(Component, recipe)` and
  `createRecipeContext`: a forwarded key is passed to the component **instead of**
  being read as a variant. Slot providers (`withProvider`) read the variant and
  then forward it. Separator therefore passes Base UI its `orientation` under a
  private prop instead of using `forwardProps`.
- Use Base UI's `render` prop and `useRender` for element composition. Refs reach
  the rendered element, including a ref supplied on an element passed to
  `render`. Retain `nativeButton={false}` when composing Button onto an anchor.
  Bend components don't take `as`; `Text`, `Heading` and `Paragraph` use
  `render` too (`<Heading render={<h1 />}>`). The layout elements re-exported
  from Panda (`Box`, `Stack`, `Flex`, `Grid`) keep Panda's own `as`.
- A trigger that renders a Bend `Button` by default (Dialog, AlertDialog,
  Popover, Menu) builds its `render` with `splitButtonTrigger` from
  `src/internal/button-trigger.tsx`, so Button-only props never reach the DOM
  when a caller passes a custom `render`.
- React context crosses portals. Select deliberately has separate control and
  dropdown recipes; the dropdown provider lives on Positioner. Dialog shares
  one root context with its portalled Positioner, Popup, Title and Description.
- Panda supplies wrapper display names such as `withContext(RenderButton)`.
  Keep explicit public component names where adapters already define them.
- **TypeScript limitation:** TS 6 reports TS2590 when comparing the complete
  single-recipe fixture signature with a forwarded style-name collision. A
  named interface equivalent to that signature also exceeds the union limit.
  The runtime fixture uses a local assertion to a small interface containing
  only its tested props. Factory options remain checked through explicit
  component/forwarded-key type parameters. This validates runtime forwarding;
  it does not establish that Panda's full inferred signature is usable in every
  consumer. Button, Select and Dialog retain their existing public types, and
  no new production type facade is introduced for this limitation.

## Verification

`packages/base-ui/src/components/factory.spec.tsx` renders real Panda contexts
and Base UI components without mocking them. It covers:

- Single-recipe context defaults, explicit overrides, native/style prop
  collisions, `useRender`, refs, default props and display names.
- A slot variant that also controls native disabled behavior through
  `forwardProps`, including inherited Label styling.
- Button compound parts, variant propagation, consumer classes, style-prop
  consumption, events and anchor composition.
- Select option selection, slot classes, Popup defaults, refs and a real portal.
- Dialog open/close, Button trigger composition, root variants across a real
  portal, accessible naming/description, Backdrop and Popup refs.

These are DOM and class-contract checks in jsdom. Actual CSS appearance and
floating geometry remain covered by the browser/Storybook workflow.

Run the focused suite with:

```sh
pnpm nx run base-ui:test --testFiles=src/components/factory.spec.tsx
pnpm nx run base-ui:typecheck
```
