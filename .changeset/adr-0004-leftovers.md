---
'@bend-ui/base-ui': minor
'@bend-ui/preset': patch
---

Finish the ADR-0004 cleanup.

- **Breaking:** `Text`, `Heading` and `Paragraph` take `render` instead of `as` (ADR-0004 rule 6). Replace `<Heading as="h1">` with `<Heading render={<h1 />}>` and `<Text as="p">` with `<Text render={<p />}>` or `<Paragraph>`.
- Dialog, AlertDialog, Popover and Menu triggers no longer pass Button props (`variant`, `size`, `isRounded`, `isLoading`, `icon`, …) to the DOM when a custom `render` replaces the default Button. `isDisabled` now disables the trigger itself. Popover and Menu triggers also turn style props into a class with a custom `render`, like Dialog's. Popover and Menu triggers accept Button props in their types, like Dialog's.
- A Sidebar nested inside another one keeps its own collapse state: the icon-rail rules are scoped to the nearest sidebar root (CSS `@scope`), and only the outermost Sidebar.Provider answers the Cmd/Ctrl+B shortcut. `@scope` needs Chrome/Edge 118+, Safari 17.4+ or Firefox 146+; older browsers, and Chrome 118–147 (which has `@scope` but not `@supports at-rule()`), also apply the previous descendant rules, so there a nested sidebar still follows a collapsed outer one, as before.
