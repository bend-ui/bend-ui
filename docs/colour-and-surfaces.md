# Colour and surfaces (W3, BEN-56)

Status: default theme implemented, 21 December 2026. Personalities are bridged and get re-validated in BEN-143.

The Bend default colour system has two layers.

1. **Scales** ([tokens/scales.ts](../packages/preset/src/tokens/scales.ts)): one twelve-step scale per tone (`neutral`, `accent`, `danger`, `warning`, `success`, `info`), with designed light and dark values and translucent `a1`–`a12` steps. Defaults are Radix Colors. Each step has one job: 1–2 app backgrounds, 3–5 component backgrounds (rest, hover, pressed), 6–8 borders, 9–10 solids, 11–12 text. Generate a scale for any hue with `createScale({ hue, chroma })`.
2. **Roles** ([semanticTokens/color-roles.ts](../packages/preset/src/semanticTokens/color-roles.ts)). Recipes use these. Names follow [HeroUI](https://heroui.com) for areas and [Practical UI](https://www.practical-ui.com) for paint: `surface` is for large areas that hold content and `fill` is for small controls, as in Shopify Polaris (`bg-surface` and `bg-fill`). Ben chose this on 22 December 2026.

| Role                                                                                | Use                                                                                                                            |
| ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `background`, `foreground`                                                          | App canvas and body text                                                                                                       |
| `background.inverse` (+ `.foreground`)                                              | Tooltips, dark rails                                                                                                           |
| `surface` (+ `.foreground`, `.hover`)                                               | Cards and inset content                                                                                                        |
| `surface.secondary`                                                                 | Tinted panel that holds inset surfaces                                                                                         |
| `surface.tertiary`                                                                  | Inset well inside a surface                                                                                                    |
| `overlay` (+ `.foreground`)                                                         | Popovers, menus, dialogs                                                                                                       |
| `muted`                                                                             | Secondary text (4.5:1 on every surface)                                                                                        |
| `link`, `focus`, `backdrop`                                                         | Links, focus rings, modal scrims                                                                                               |
| `stroke`, `stroke.secondary`, `stroke.tertiary`, `separator`                        | Edges and dividers (translucent)                                                                                               |
| `field.background`, `.foreground`, `.placeholder`, `.border` (+ `.hover`, `.focus`) | Form fields                                                                                                                    |
| `fill` (+ `.hover`, `.active`, `.foreground`, `.soft`)                              | Quiet neutral controls                                                                                                         |
| `fill.accent`, `fill.danger`, `fill.warning`, `fill.success`, `fill.info`           | `DEFAULT` solid, `.hover`, `.active`, `.foreground`, `.soft` (+ `.hover`, `.active`, `.foreground`); edges are `stroke.<tone>` |
| `accent.1`–`accent.12`, `accent.a1`–`a12` (per tone)                                | Raw scale steps                                                                                                                |

Surfaces nest as in the reference designs: a tinted `surface.secondary` panel holds white `surface` cards. Light mode separates levels by tint, dark mode by lightness. Shadows (`surface`, `overlay`, `field`, `tactile`, `highlight`) are translucent black, with a top highlight and hairline in dark mode. Layer styles `surface`, `surface.secondary`, `surface.tertiary`, `surface.overlay` and `tactile` pair each background with its foreground and shadow.

## Contrast

`createColorTokens({ contrast })` (exported from `@bend-ui/preset`, with `createScale`) defaults to `'AA'`: solid fills are darkened until their foreground reaches 4.5:1, soft-tint text is adjusted to 4.5:1 on every tint and surface, and field borders reach 3:1 on every surface. Hover and pressed move away from the label colour, so they darken under white text and lighten under the dark warning label. `'visual'` keeps the raw step 9 (white on the default blue is 3.3:1) and lighter field borders. [contrast.spec.ts](../packages/preset/src/semanticTokens/contrast.spec.ts) checks the role pairs in both modes: text, links, soft labels (rest, hover and pressed tints) and field borders on every surface, solid labels on every state.

## Colour mode

Reference tokens are re-declared under both colour-mode conditions, so a `data-color-mode` region nested inside the opposite mode resolves its roles correctly. Put `data-panda-theme` on an ancestor of such a region, not on the same element: Panda scopes themed modes as `[theme] :where(mode)`. Known limit: when a `default` region sits inside a personality, both Themes' colour-mode rules match with equal specificity and Panda emits Themes alphabetically, so the personality's accent tokens (`accent.*`, `fill.accent`, `link`, `focus`) can win. The docs review page reads values from the preset for that reason.

## Migration

The legacy `bg` roles and the extra `fill`, `text`, `stroke` and `icon` variants (`fill.weak`, `stroke.strong`, `fill.primary`, …) now read the scales, so every recipe has light and dark parity and the recipe `_dark` patches are gone. New recipes should use the roles above; existing recipes move over in a follow-up, then the legacy roles are removed. The `default` Theme re-declares the root roles, so `data-panda-theme="default"` resets a personality. Personalities and `createTheme` variants bridge their 50–950 ramps onto the steps (`rampScaleTokens`, `bridgedToneTokens`), so accent and every status colour follow the Theme's palettes; their contrast is re-validated in BEN-143.

Storybook: **Foundations / Colour and surfaces**. Docs site: **Foundation / Colour and surfaces**.
