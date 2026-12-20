# Bend UI Context

Bend UI is a proof-of-concept React design-system workspace for projects using Panda CSS. Its job is to provide a strong design-system foundation: reusable Panda recipes, React package adapters for major headless component libraries, and tooling for teams to create, generate, eject, and maintain their own design-system code.

The API is still allowed to change. Prefer documentation and implementation plans that make the current direction explicit over claims that the public surface is stable.

## Product Goal

Bend UI helps teams start and maintain design-system libraries without coupling their visual system to one React headless component library.

Bend UI is both a library and a toolkit:

- **Library**: a complete, polished set of components for developers who want to build something quickly.
- **Toolkit**: a starting point for engineers creating their own design system, so they do not have to set up tokens, recipes, adapters, and docs from scratch.

It is close in spirit to shadcn/ui, but it should give more flexibility than shadcn/ui's deliberately simple model while still shipping a recommended baseline: the design preset, the default recipes, and the documented component contracts.

The first happy path is a team starting a new design system. The core idea is that styles live in Panda CSS recipes. A user can consume a Bend UI package directly, generate a component into their own project, or eject a component later and keep customizing it locally. Because the recipe owns the styling, teams can change visual design without maintaining every complete component implementation themselves.

Generation and ejection should take inspiration from shadcn/ui and Park UI: CLI-first, source-oriented, and friendly to local ownership. An ejected component should become local code in the user's project, not a permanent dependency on Bend UI React foundation modules. The exact source format is still undecided: it may generate from package source directly or from a curated registry format with metadata.

Longer term, Bend UI should include tooling for design-system creation and maintenance: CLI tools, agent skills, prompts, token management, component generation, and upgrade/ejection workflows.

The toolkit should support more than one headless library, in this order:

1. **Base UI** first, as the proof of concept and to set up the whole system (tokens, recipes, docs, packaging).
2. **Ark UI** next. It comes from the same team as Panda CSS. It stays frozen (see below) until the Base UI proof of concept is in place.
3. **Vercel's UI SDK**, possibly, afterwards. It is not a component library like Base UI: it supplies behaviors that can be composed into custom interactions (for example a DJ turntable or a seat picker) without a dedicated component for each.

Supporting headless libraries that shadcn/ui does not cover is an idea under study, not a decision.

Current adapter status:

- Base UI: the v0 adapter.
- Ark UI: frozen as experimental (decision D1). It is kept building and tested, but gets no new components or investment until the owner decides to unfreeze it.
- React Aria Components: parked (decision D1). It stays in the workspace, but its place in the toolkit is not decided.

The prior experimental Radix UI adapter has been removed. Do not treat Radix parity as a goal unless that decision changes.

Initial v0 scope: ship a minimal but complete design system around Base UI first. Base UI is the first supported adapter because it has current ecosystem momentum and is already the most active package in this workspace. V0 should include a good design preset and a basic documentation site. CLI generation/ejection can wait until after the first design-system slice is coherent.

## Domain Vocabulary

Use these terms when discussing the repo.

- **Design system**: the whole Bend UI product: tokens, recipes, React primitives, package adapters, generation/ejection paths, docs, demos, and release checks.
- **Token system**: named design values such as colors, spacing, typography, shadows, radii, and semantic tones.
- **Recipe**: a Panda CSS style module for one visual pattern. Recipes may be single-part or slot-based.
- **Structural preset**: `@bend-ui/preset-base`, the Panda CSS preset for structural recipe shape only. It should define parts, slots, state selectors, and minimal layout structure; it should not define product colors, padding scales, typography choices, or other visual decisions.
- **Design preset**: `@bend-ui/preset`, the Panda CSS preset for the actual Bend UI visual language. It composes the structural preset and adds tokens, semantic tokens, colors, spacing, typography, themes, global CSS, and the canonical state-attribute conditions.
- **Theme**: a single swappable brand variant registered under Panda's `themes:` key inside the design preset (the six theme personalities `stratus`, `solstice`, `volt`, `nebula`, `canopy`, and `aster`, plus the older palette-only `default`, `proton`, `neutron`, and `quark`). Reserve "theme" for this concept only. Do not use "theme preset" to mean the whole visual layer — that is the **Design preset**.
- **Theme personality**: the complete visual identity of a Theme across color, typography, shape, elevation, density, and motion. Theme personality is independent of Color mode: changing personality swaps brand expression, while changing color mode selects its light or dark presentation.
- **Color mode**: the light, dark, or system-controlled presentation axis for a Theme personality. The Docs site exposes only Color mode; the site renders the `stratus` Theme personality, with no switcher.
- **Styled system**: generated Panda CSS output consumed by the React packages. Do not hand-edit generated styled-system output unless a plan explicitly says so.
- **React foundation**: the removed transitional module that previously centralized styled elements, layout primitives, polymorphic composition, and shared helpers. Package adapters now use Panda's generated helpers and their upstream primitive library's native composition model instead.
- **Package adapter**: a package that adapts an upstream primitive library into the Bend UI design system. Base UI is the v0 adapter. Ark UI is frozen as experimental (kept building and tested, not a target for new work until it is unfrozen). React Aria Components is parked.
- **Adapter-native component catalog**: the set of Bend-styled components an adapter exposes by following its upstream primitive library's names, composition model, and API shape. It should share Bend UI visual intent without forcing identical component parity across adapters.
- **Component catalog matrix**: the single central document (`docs/component-catalog.md`) that tracks, per adapter, product intent (`v0`, `planned`, `defer`, `exclude`, `primitive-only`, `covered-by-pattern`) and status (`missing`, `partial`, `implemented`), with one column per implemented criterion. It covers Base UI, Ark UI, and React Aria together and is the source of truth for "how up to date are we." API drift is caught by TypeScript when the upstream version is bumped (adapters extend upstream prop types), recorded as a per-adapter "verified against upstream vX" marker; there is no separate drift detector.
- **Implemented**: a component status that requires all five criteria: **styled** (applies a Panda recipe or the styled system, not a bare upstream re-export), **prop-driven** (renders only what it is given, no hardcoded demo content), **typed** (exports a props type extending upstream), **tested** (a spec renders and asserts on it), and **documented** (has a Docs site page). A component that is merely present and exported is `partial`.
- **Upstream primitive**: a component primitive from an external library such as `@ark-ui/react`, `@base-ui/react`, `react-aria-components`, or `radix-ui`.
- **Part**: a named slot in a compound module, exposed through a `data-slot` attribute and styled by a slot recipe. `data-slot` is the only part attribute; recipes, tests and docs never select `data-part` (ADR-0004).
- **State-attribute contract**: the canonical, discrete-boolean DOM state attributes (`data-open`, `data-checked`, `data-disabled`, `data-selected`, `data-invalid`, `data-readonly`, `data-highlighted`, …) that recipes style against. Panda conditions match every supported library's native attributes via `:is()` unions (e.g. `open: '&:is([data-open], [data-state="open"])'`), so a single conditions set is implementation-agnostic. Runtime normalization inside an adapter component is a last resort, only for states where a union selector is ambiguous. See `docs/adr/0002`.
- **`createBendPreset()`**: the preset builder in `@bend-ui/preset` (evolved from the old `preset()` factory). Composes the structural and design presets and merges consumer extensions. It has no per-library option — the state-attribute contract makes one conditions set serve all adapters.
- **`createBendConfig()`**: the setup builder in `@bend-ui/config`. Sugar over Panda's `defineConfig()` that installs the Bend preset, sets defaults, and composes consumer hooks without replacing them.
- **Component source registry**: the internal canonical source and metadata for Bend UI component templates that can be synchronized into public package adapters or copied into a user's project by CLI tooling. It is not a public runtime dependency.
- **Generated component**: a component copied or created in the user's project from the component source registry by CLI tooling.
- **Ejected component**: a component that started from Bend UI but is now owned and modified in the user's codebase. Ejected components should depend on the user's Panda/styled-system setup and chosen headless library, not on a Bend UI runtime foundation.
- **Design-system tooling**: CLI tools, agent skills, prompts, token management, generation workflows, and maintenance workflows that help users create and evolve a design system.
- **Distributed skill**: a portable agent skill whose canonical source lives under the repository's root `skills/<name>` publishing directory. Bend UI exposes its own Distributed skills to supported agents through symlinks such as `.agents/skills/<name>` and `.claude/skills/<name>` rather than maintaining copies.
- **Operational pattern**: a higher-level UI pattern for dense application screens, such as surfaces, metrics, page headers, action rows, and timeline items.
- **Demo app**: an app that proves a single package adapter and operational patterns in realistic screens. Every adapter demo implements the same canonical scenarios (dental management and ski resort operations) so adapters stay visibly comparable. Pure scenario data is shared via the `demo-data` lib; page composition stays per-adapter because upstream composition differs. Demos are sequenced behind each adapter's implementation — the Base UI demo is the reference; other demos follow when their adapter is implemented.
- **Customization harness**: a consuming app that proves consumer-side design-system customization from the outside. It consumes a package adapter (Base UI for v0) but wires its own Panda config, demonstrating Level 2 (override tokens, extend the design preset, swap themes) and Level 3 (compose the structural preset with a custom design preset that replaces `@bend-ui/preset`) — all without changing component code. It is a visual proof surface, not a realistic operational demo.
- **Docs site**: the Next.js application (`apps/website`) that explains installation, foundations, and selected modules. It uses Fumadocs headless primitives (`fumadocs-core`, `fumadocs-mdx`) for content sourcing, page tree, table of contents, search index, and the MDX/Shiki pipeline, but the visible chrome is styled with `@bend-ui/base-ui` and the design preset — not `fumadocs-ui` (which is Tailwind-coupled). See `docs/adr/0003`.
- **Package health**: the build, export, metadata, dependency, and CI checks that determine whether a public package is safe to publish.

## Workspace Map

### Foundation packages

- `packages/preset-base`: structural preset. It should describe component anatomy and state structure without product styling such as colors, padding, typography, or theme decisions.
- `packages/preset`: design preset. It composes `preset-base` and adds the Bend UI visual language: tokens, semantic tokens, themes, global CSS, and the canonical state-attribute conditions. Exposes `createBendPreset()` (the former `preset()` factory, minus the per-library option).
- `packages/config`: `@bend-ui/config`. Thin setup package exposing `createBendConfig()`, sugar over Panda's `defineConfig()` that installs the Bend preset, sets defaults, and composes consumer hooks without clobbering them. `defineConfig()` remains usable directly.
- `packages/styled-system`: checked-in workspace package for generated Panda output used by examples and packages.
- `packages/react-utils`: small shared utilities. Keep these deep enough to justify their existence; avoid pass-through helpers.

### Package adapters

- `packages/base-ui`: Bend UI adapter over Base UI. This is the v0 focus and currently the most active adapter.
- `packages/ark-ui`: Bend UI adapter over Ark UI (`@bend-ui/ark-ui`). Frozen as experimental: keep it building and tested, but add no new components and do not treat it as a support target for new work.
- `packages/react-aria`: Bend UI adapter over React Aria Components (`@bend-ui/react-aria`). Parked: it mostly re-exports upstream components, and its place in the toolkit is not decided.

Package adapters should hide upstream primitive details where Bend UI has a clear opinion. They may expose compound parts when callers need composition, but callers should not need to relearn every upstream primitive's naming and styling quirks.

Adapters should stay flexible: users may consume them as packages, generate components into their project, or eject components when they need local ownership.

Adapter naming should generally follow the upstream primitive library. Authors may already know Base UI, Ark UI, or React Aria naming, so matching upstream anatomy is more important than forcing identical Bend UI part names across all adapters.

Do not introduce a replacement shared React foundation for the package adapters. Polymorphism and missing primitive coverage should live per adapter unless a genuinely deep shared module emerges.

### Apps and docs

- `apps/storybook`: central Storybook surface.
- `apps/website`: documentation site. For v0, this should explain the Base UI adapter, the design preset, installation, and basic usage.
- `apps/vite-base-ui`: Base UI demo app with dental management and ski resort operations. This is the reference demo; other adapter demos follow its contract.
- `apps/vite-base-ui-e2e`: Playwright coverage for the Base UI demo.
- `apps/vite-base-ui-theming`: customization harness. Consumes the Base UI adapter but wires its own Panda config to prove Level 2 and Level 3 design-system customization; renders a curated component gallery. Verified as a visual proof surface plus a renderability smoke test, riding the existing visual-review workflow.
- `apps/vite-ark-ui`: Ark UI demo (renamed from `vite-ark`). Ark UI is frozen as experimental: keep the demo building, but do not invest in it.
- `apps/playground-panda`: Panda proof surface.
- `demo-data`: private, unscoped workspace lib holding shared demo scenario fixtures and types (dental management, ski resort). No adapter or product dependencies; consumed by adapter demos and the customization harness.
- Possible future `apps/vite-react-aria`: React Aria demo, only if React Aria is taken off parked and implemented.

### Tooling and plans

- `CLAUDE.md`: agent instructions for Nx usage and project context.
- `plans/`: advisor-authored implementation plans. Treat these as work orders, not design decisions.
- `.github/workflows/`: CI and visual review workflows.
- `docs/component-catalog.md`: the Component catalog matrix (see glossary). Re-audited from source on 2026-11-15 against the five-criterion definition of **Implemented**.
- Per-adapter `AGENTS.md`: thin, auto-loaded orientation for each adapter package (base-ui, ark-ui, react-aria) pointing to its upstream library's canonical docs and pinned version, plus pointers to the `component-libraries` skill and the catalog matrix. These do not duplicate the implementation how-to.
- `component-libraries` skill: the detailed, on-demand adapter workflow (structure, the ADR-0004 authoring patterns on Panda's generated contexts, adding components, missing-component checks). It is the counterpart to the thin per-adapter `AGENTS.md` files and must track the current package names and patterns.

## Main Flows

### Styling flow

1. `packages/preset-base` defines structural recipe anatomy and state shape.
2. `packages/preset` composes `preset-base` and adds visual design decisions: tokens, semantic tokens, themes, global CSS, and the canonical state-attribute conditions.
3. Panda CSS generates styled-system artifacts for packages and apps.
4. Package adapters compose upstream primitives with Bend UI recipes, generated helpers, and small utilities from `@bend-ui/core` where appropriate.
5. Storybook, docs, and demos exercise the adapters.

### Adapter flow

1. A package adapter imports an upstream primitive.
2. It applies a recipe directly through Panda's generated contexts from `@bend-ui/styled-system/jsx`, as ADR-0004 (`docs/adr/0004-author-components-on-panda-generated-contexts.md`) records. Slot parts use `createSlotRecipeContext(recipe)` (`withProvider`, `withRootProvider` for a root with no DOM node, `withContext` for every other part, including tag names such as `withContext('div', 'positioner')`). A single-part recipe uses `styled(Primitive, recipe)`. Behavior and unstyled parts are exported as the upstream primitive, unwrapped. A Base UI part whose `className` or `style` must accept state callbacks is wrapped with the internal `withStateClassName` helper (`packages/base-ui/src/internal/state-class-name.tsx`), the only Bend-owned authoring helper. There is no Bend authoring layer on top of Panda: the legacy `withRecipe` / `withParts` / `bend` helpers are retired from `@bend-ui/core` and survive only inside the frozen Ark adapter (`packages/ark-ui/src/utils/legacy-factory.tsx`).
3. It exports a compound Bend UI module.
4. Apps and docs import the Bend UI module, not the upstream primitive.
5. CLI generation/ejection tooling may copy the module shape into a user's project while keeping recipe-driven styling.
6. Ejected components become local code and should not require a Bend UI runtime foundation.

Open question: decide whether generation should also copy/eject recipes, or whether generated components should assume the user installed `@bend-ui/preset`.

### Demo flow

1. Shared scenario data and types live in the `demo-data` lib; every adapter demo consumes the same fixtures.
2. Demo pages compose package adapter modules and operational patterns. Page composition stays per-adapter because upstream composition differs; only the data is shared.
3. Adapter demos implement the same canonical scenarios so the same screen can be compared across adapters.
4. E2E and visual tests should verify user-visible flows rather than upstream primitive internals.

### Customization flow

1. The customization harness (`apps/vite-base-ui-theming`) consumes the Base UI adapter but owns its Panda config.
2. Level 2: it overrides tokens, extends the design preset, or swaps bundled themes without touching component code.
3. Level 3: it composes the structural preset with a custom design preset that replaces `@bend-ui/preset`, proving the visual language can be replaced wholesale.
4. It renders a curated component gallery and is verified as a visual proof surface plus a renderability smoke test.

## Architectural Direction

The repo wants deeper modules at these seams:

- **Styling adapter seam**: recipe splitting, part naming, default props, refs, and display names should have strong locality instead of being reimplemented per package adapter.
- **Recipe catalog**: recipe ownership across the structural preset and design preset should be easy to explain and test. Structural anatomy belongs in `preset-base`; visual decisions belong in `preset`.
- **Sidebar and operational patterns**: deeper modules are emerging in `packages/base-ui`; reuse the ideas without copying demo-specific details into every adapter.
- **Generation and ejection path**: the package interface should not block users who want to own generated components locally. Ejected components should become local code, not thin imports from Bend UI packages.
- **Adapter anatomy**: package adapters should generally match upstream naming and composition instead of forcing one shared naming scheme.
- **Base UI v0 slice**: prioritize `packages/base-ui`, the design preset, and the docs site before broadening adapter support or investing in CLI generation.
- **Design-system tooling**: CLI tools, agent skills, prompts, token management, and maintenance workflows are part of the long-term product, not side projects.
- **Package health**: build, export, audit, and metadata checks should become a single understandable release story for public packages.

## Testing Expectations

- Use Nx through pnpm: `pnpm nx ...`, `pnpm build:packages`, `pnpm exec nx affected --target=test`.
- Prefer tests at the Bend UI module interface. Do not test upstream primitive implementation details unless the adapter intentionally exposes them.
- For package adapters, useful tests assert renderability, compound part exposure, ARIA-visible behaviour, and variant/part wiring.
- For demos, useful tests assert route-level flows and visible operational outcomes.

## Agent Guidance

- Read this file before proposing architecture changes.
- Use the vocabulary above in plans, reviews, and issue descriptions.
- When a new stable concept appears, add it to this file before spreading the term through code or docs.
- If a decision should prevent future agents from re-suggesting a refactor, write an ADR under `docs/adr/`.
