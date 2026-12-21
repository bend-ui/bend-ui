---
status: accepted
---

# Author components on Panda's generated recipe contexts

Bend UI components are authored directly on the recipe contexts Panda CSS v2 generates in `@bend-ui/styled-system/jsx`. We do not add our own authoring layer (the proposed `createPart` / `createParts`). From Panda 2.6, `createSlotRecipeContext` and `createRecipeContext` give us slot mapping, a `data-slot` attribute on every slot part, `unstyled`, `defaultProps`, `forwardProps`, a group `PropsProvider` and `useClassNames`. That is everything the wrapper was meant to add. Chakra v3 and Park UI author the same way, and BEN-150 itself said to prefer the direct Panda helpers if an abstraction could not add more than it costs. This ADR builds on ADR-0001 (native upstream composition), ADR-0002 (state attributes), the context choices BEN-33 validated in `docs/base-ui-panda-contexts.md`, and the anatomy kinds BEN-32 defined in `docs/component-recipe-contracts.md`. It requires Panda CSS 2.6 or later.

## Rules

1. **Slot parts** (BEN-32 kind `slot`) use `createSlotRecipeContext(recipe)`:
   - `withProvider(Primitive, slot)` for a root that renders an element.
   - `withRootProvider(Primitive)` for a root that renders no DOM node (Base UI `Dialog.Root`, `Popover.Root`, `Select.Root`).
   - `withContext(Primitive, slot)` for every other slot part, including plain layout parts such as `withContext('div', 'positioner')`.
2. **Recipe parts and single-part components** (BEN-32 kind `recipe`, such as Dialog's backdrop) use `styled(Primitive, recipe)`, or `createRecipeContext(recipe).withContext(Primitive)` when a group component needs to set variants for its children.
3. **Behavior and unstyled parts** (BEN-32 kinds `behavior` and `unstyled`, such as Dialog's Portal) are exported as the upstream primitive, unwrapped. If one later needs a styling hook, it becomes a `slot` part in its recipe and its contract. Nothing sets a part attribute by hand.
4. **Custom markup inside a part** (an icon, an extra element) reads its class from `useClassNames()`. It does not call the recipe by hand.
5. **`data-slot` is the only part attribute.** Recipes, tests and docs select `data-slot`. They never select `data-part`, or a headless library's own part attributes (Ark's `data-scope` / `data-part` today, `data-<component>-<part>` in Ark 6). A part's public name can still differ from its slot, as BEN-32 allows (Dialog's `Popup` binds to `content`).
6. **`render` is the only element-swap API.** No `as`, no `asChild`. This matches Base UI, Ark 6 and Vercel UI SDK.
7. **Keep upstream props intact.** A provider consumes recipe variant names before the upstream component sees them. When a variant shares a name with an upstream prop (`disabled`, `orientation`) or a style prop (`translate`, `width`), list it in `forwardProps`, as `docs/base-ui-panda-contexts.md` describes.
8. **One internal helper for Base UI state callbacks.** Base UI lets `className` and `style` be functions of component state, and Panda merges `className` with `cx()`, which expects strings. A single internal helper resolves the callback against state, then merges it with the slot class. It replaces the merges now written by hand in Dialog, Popover, Menu, Tooltip, Input and Separator. It is not exported, and it is the only Bend-owned authoring helper.
9. **Export shape.** Each part is a named export in the component file, and the component's namespace is built from those parts (`Dialog.Root`, `Dialog.Popup`), matching Base UI's own API. Existing components keep their current public shape, including callable namespaces such as `Dialog` and `Avatar`, so this ADR causes no breaking change. Whether to drop callable namespaces is left to the W5 API vocabulary work.
10. **Variant defaults live in the recipe's `defaultVariants`**, never in `defaultProps`. `defaultProps` is only for HTML or upstream props.

## Example

A trimmed Base UI Dialog using the real `dialog` slots (`positioner`, `content`, `title`, `description`, `closeTrigger`) and the separate `backdrop` recipe:

```tsx
'use client';
import { Dialog as Primitive } from '@base-ui/react/dialog';
import { createSlotRecipeContext, styled } from '@bend-ui/styled-system/jsx';
import { backdrop, dialog } from '@bend-ui/styled-system/recipes';
import { withStateClassName } from '../../internal/state-class-name';

const { withRootProvider, withContext } = createSlotRecipeContext(dialog);

export const Root = withRootProvider(Primitive.Root); // provider, no DOM
export const Portal = Primitive.Portal; // behavior part, unwrapped
export const Backdrop = styled(Primitive.Backdrop, backdrop); // recipe part
export const Positioner = withContext('div', 'positioner');
export const Popup = withStateClassName(Primitive.Popup, (Bridge) =>
  withContext(Bridge, 'content'),
);
export const Title = withContext(Primitive.Title, 'title');
export const Description = withContext(Primitive.Description, 'description');
export const Close = withContext(Primitive.Close, 'closeTrigger');
```

`withStateClassName` lives in `packages/base-ui/src/internal/state-class-name.tsx`. It takes the primitive and a function that wraps it with a Panda context, because the state callback has to bypass Panda's `cx()` on the way in and be resolved inside the primitive. The real Dialog also keeps its Button-styled Trigger and its surface scope.

## Considered options

- **`createPart(recipe, primitive)` / `createParts(recipe, partMap)`, modelled on Vercel UI SDK.** Rejected for now. Panda's generated helpers already provide the namespace-of-parts shape and `data-slot` that we wanted to borrow from UI SDK. A wrapper would re-type every part on top of Panda's types, which BEN-33 showed are already close to TypeScript's union limits (TS2590). Revisit only if a second adapter (Ark) shows real duplication that Panda's helpers cannot absorb.
- **Keep the legacy `withRecipe` / `withParts` from `@bend-ui/core`.** Rejected. They emit `data-part` while Panda's helpers emit `data-slot`, they duplicate what Panda now generates, and the name `createRecipeContext` in `@bend-ui/core` collides with Panda's different API of the same name.
- **`data-part` as the part attribute.** Rejected. Panda, shadcn/ui and Vercel UI SDK all use `data-slot`, and Ark 6 drops `data-part` entirely.

## Consequences

- `packages/core/src/compound/legacy-factory.tsx` (`withRecipe`, `withParts`, legacy `createRecipeContext`, `bend`) is deprecated. Parts that used `bend.div` pass a tag name (`withContext('div', 'body')`) instead. The 8 `withParts` files and 2 `withRecipe` files (Dialog, Toggle) in `packages/base-ui` migrate, then the file and its re-exports from `@bend-ui/base-ui/utils` are deleted.
- `data-part` set by hand through `defaultProps` (Field, Accordion, Input, Checkbox), the tests that select it, and recipes that select `[data-part=...]` move to `data-slot` with the parts. The `sidebar` recipe's icon-collapsed rules select `data-part` while its parts emit `data-slot`, so they likely never match today.
- `SlotRecipeComponent` in `packages/core/src/compound/recipe-component.ts` and the `as unknown as` casts on parts are removed where Panda 2.3+ exported types make them unnecessary.
- `createCompoundComponent` / `createButton` in `@bend-ui/core` are only used by the frozen Ark adapter. They stay frozen with it and are not used for new work.
- These docs are updated to match: `CONTEXT.md` (the **Part** definition and the adapter pattern that names `withRecipe` / `withParts`), `docs/base-ui-panda-contexts.md` (legacy helpers are no longer kept), the `component-libraries` skill and the adapter `AGENTS.md` files.
- Reversing this later means re-wrapping every part, so it is deliberately recorded.
