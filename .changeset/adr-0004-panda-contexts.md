---
'@bend-ui/base-ui': minor
'@bend-ui/preset': patch
---

Author Base UI components directly on Panda's generated recipe contexts (ADR-0004).

- **Removed:** `withRecipe`, `withParts`, `createRecipeContext` and `ComponentWithRecipe` from `@bend-ui/base-ui/utils`. Use `createSlotRecipeContext`, `createRecipeContext` or `styled` from your Panda `jsx` output instead.
- Parts no longer set `data-part`. Select parts with `data-slot`.
- `Input.Control` reads `size` as the recipe size variant (`sm` / `md` / `lg`), like `Input`, instead of the HTML `size` attribute.
- `Checkbox.Label` now carries the Checkbox `root` slot styles; give it the same `size` as `Checkbox.Root`.
- Dialog, Popover, Menu and Tooltip popups, Input controls, Separator, Toggle and ToggleGroup items accept Base UI `className` / `style` state callbacks alongside the recipe class.
- Sidebar's collapsed icon rail now hides labels and adjusts padding as intended. Its rules are scoped to Sidebar's own parts.
