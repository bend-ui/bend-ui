---
name: "component-libraries"
description: "Working with the Bend UI package adapters. USE when adding, checking, or comparing components across packages/base-ui (@base-ui/react wrapper), packages/ark-ui (@ark-ui/react wrapper), and packages/react-aria (react-aria-components wrapper). Trigger words: add component, missing component, check components, base-ui, ark-ui, react-aria, @bend-ui/base-ui, @bend-ui/ark-ui, @bend-ui/react-aria, adapter."
---

# Component Libraries

Bend UI wraps three upstream primitive libraries. Each package adapter lives under
`packages/` and exposes a Bend-styled version of its upstream components.

| Package (folder) | Upstream | npm name |
|---|---|---|
| `packages/base-ui` | `@base-ui/react` | `@bend-ui/base-ui` |
| `packages/ark-ui` | `@ark-ui/react` | `@bend-ui/ark-ui` |
| `packages/react-aria` | `react-aria-components` | `@bend-ui/react-aria` |

`packages/ark-ui` is frozen as experimental: keep it building and tested, but do not add
new Ark UI components or invest in it unless that decision changes. Base UI is the focus.

The former Ariakit adapter is archived (removed from the workspace; see git history). It is not a support target.

For each adapter's upstream identity and pinned version, see that package's `AGENTS.md`.
For per-component intent and status, see the **Component catalog matrix** at
`docs/component-catalog.md`. A component is `implemented` only when it is styled,
prop-driven, typed, tested, and documented; anything less is `partial`.

---

## Discovery (no dedicated MCP)

There is **no `ark-ui` or `panda` MCP server** in this workspace. Discover components and
styling primitives from:

- **Upstream docs** for the version pinned in each adapter's `package.json`.
- **The installed package exports**, e.g.:

```bash
node -e "console.log(Object.keys(require('react-aria-components')).sort().join('\n'))"
node -e "console.log(Object.keys(require('@ark-ui/react')).sort().join('\n'))"
```

- **The generated styled-system** for recipes, tokens, and conditions:
  `packages/styled-system/recipes`, `.../tokens`, `.../css`, `.../jsx`.

---

## Implementation patterns

Base UI components author directly on the recipe contexts Panda generates in
`@bend-ui/styled-system/jsx`, as `docs/adr/0004-author-components-on-panda-generated-contexts.md`
records. There is no Bend authoring layer on top. Rules in short:

- `data-slot` is the only part attribute. Never set or select `data-part`.
- `render` is the only element-swap API. No `as`, no `asChild`.
- Variant defaults live in the recipe's `defaultVariants`, never in `defaultProps`.
- Custom markup inside a part reads its class from `useClassNames()`; never call the recipe by hand.

### Pattern A — `createSlotRecipeContext` (slot parts)

`withProvider(Component, slot)` styles a root that renders an element and provides
the recipe. `withRootProvider(Component)` does the same for a root with no DOM node
(`Dialog.Root`, `Popover.Root`, `Select.Root`). `withContext(Component, slot)` styles
every other part, including plain layout parts given a tag name.

```tsx
import { Button as ButtonPrimitive } from '@base-ui/react/button';
import { createSlotRecipeContext } from '@bend-ui/styled-system/jsx';
import { button } from '@bend-ui/styled-system/recipes';

const { withProvider, withContext } = createSlotRecipeContext(button);

const ButtonRoot = withProvider(ButtonPrimitive, 'root');
const ButtonLabel = withContext('span', 'label');
const ButtonIcon = withContext('span', 'icon');

export const Button = Object.assign(Component, {
  Root: ButtonRoot,
  Label: ButtonLabel,
  Icon: ButtonIcon,
});
```

When a variant shares a name with an upstream prop (`disabled`, `orientation`), list
it in `forwardProps` on the provider so the upstream component still receives it.

### Pattern B — `styled(Primitive, recipe)` (single-part recipes)

```tsx
import { Dialog as DialogPrimitive } from '@base-ui/react/dialog';
import { styled } from '@bend-ui/styled-system/jsx';
import { backdrop } from '@bend-ui/styled-system/recipes';

const DialogBackdrop = styled(DialogPrimitive.Backdrop, backdrop);
```

Use `createRecipeContext(recipe).withContext(Primitive)` instead when a group
component needs to set defaults for its children. Note that on `styled` and
`createRecipeContext`, a key in `forwardProps` is forwarded **instead of** read as a
variant (see Separator for a variant that is also an upstream prop).

### State callbacks — `withStateClassName` (Base UI only, internal)

Base UI `className` / `style` can be functions of state, but Panda's `cx()` keeps only
strings. Wrap such parts with the internal helper; it is not exported.

```tsx
import { withStateClassName } from '../../internal/state-class-name';

const DialogPopup = withStateClassName(DialogPrimitive.Popup, (Bridge) =>
  withContext(Bridge, 'content'),
);
```

### Legacy helpers (Ark only)

`withRecipe`, `withParts`, `bend` and the legacy `createRecipeContext` live only in
`packages/ark-ui/src/utils/legacy-factory.tsx` for the frozen Ark adapter, along with
`createCompoundComponent` / `createButton` and `SlotRecipeComponent` in `@bend-ui/core`.
Do not use them for new work.

### Pattern C — plain re-export (behavior and unstyled parts, no recipe)

For providers, hooks, portals and behavior-only or unstyled parts, export the upstream
primitive unwrapped:

```ts
export { ComponentName, SubPart1, SubPart2 } from '@ark-ui/react';
```

### React Aria specifics

The aria adapter styles with `cx` + the recipe rather than `createSlotRecipeContext`:

```tsx
import * as ReactAria from 'react-aria-components';
import { cx } from '@bend-ui/styled-system/css';
import { button, type ButtonVariantProps } from '@bend-ui/styled-system/recipes';

export interface ButtonProps extends ReactAria.ButtonProps, ButtonVariantProps {
  className?: string;
}

export const Button = ({ className, variant, size, ...props }: ButtonProps) => {
  const classes = button({ variant, size });
  return <ReactAria.Button className={cx(classes.root, className)} {...props} />;
};
```

---

## Package layouts

### `packages/base-ui` and `packages/ark-ui`

```
packages/<pkg>/src/
  components/
    <ComponentName>/
      <ComponentName>.tsx        ← implementation
      <ComponentName>.stories.tsx
      <ComponentName>.test.tsx   ← optional
      index.ts                   ← export * from './<ComponentName>'
    index.ts                     ← barrel: export * from each component
  index.ts                       ← export * from './components' (+ utils for base-ui)
```

`packages/base-ui/src/utils/index.ts` re-exports Panda's `styled` and the Base UI providers
(`CSPProvider`, `DirectionProvider`, `useDirection`, `mergeProps`, `mergePropsN`,
`useRender`) from `@base-ui/react`.

**Register a new component:** create the folder, then add
`export * from './<ComponentName>';` to `components/index.ts` in alphabetical order.

### `packages/react-aria`

```
packages/react-aria/src/
  components/
    <ComponentName>/
      <ComponentName>.tsx    ← styled implementation (cx + recipe)
      <ComponentName>.ts     ← plain re-export (no recipe)
      <ComponentName>.stories.tsx
      <ComponentName>.spec.tsx
  index.ts                   ← direct exports: export * from './components/<Name>/<Name>'
```

Unlike base-ui/ark-ui, react-aria exports directly from component files in `index.ts` —
there is no intermediate `components/index.ts`.

**Register a new component:** create the folder, then add
`export * from './components/<ComponentName>/<ComponentName>';` to
`packages/react-aria/src/index.ts` in alphabetical order.

Special groupings in the react-aria package:
- `Primitives/` — `Section`, `Header`, `Heading`, `Text`, `Keyboard`, `VisuallyHidden`, `FieldError`, `Pressable`, `Focusable`
- `Providers/` — `I18nProvider`, `Provider`, `RouterProvider`, `SSRProvider`
- `Hooks/` — `useAsyncList`, `useDrag`, `useDragAndDrop`, `useDrop`, `useFilter`, `useListData`, `useLocale`, `useTreeData`
- `Toast/` — exports keep the upstream `UNSTABLE_` prefix intentionally

---

## Checking for missing components

1. List component folders: `ls packages/<pkg>/src/components/`
2. Get the upstream component list from docs for the pinned version, or from installed
   exports (see Discovery above):
   - Base UI: https://base-ui.com/react/overview/quick-start
   - Ark UI: https://ark-ui.com/docs/components/overview
   - React Aria: https://react-spectrum.adobe.com/react-aria/components.html
3. Diff: separate missing **visual** components (need `.tsx` + recipe) from **utility**
   components (plain re-export `.ts`).
4. For re-exports, avoid duplicating shared sub-parts (e.g. `DateInput`, `ColorThumb`)
   across folders — export them from one canonical folder only.
5. Add every new export to the barrel in alphabetical order.
6. Record the result in `docs/component-catalog.md` (status + the five criteria columns), and
   update that adapter's **verified against upstream vX** marker when you bump the upstream
   version. API drift is caught by the TypeScript build because adapters extend upstream
   prop types.
