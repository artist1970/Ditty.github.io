# DITTY-SHELL01 — Canonical Verve N Veda chrome pilot

## Source of truth
Inspected `vervenveda/vervenveda.github.io` main `index.html`, `ecosystem/UNIVERSAL_PAGE_ARCHITECTURE.md`, and shared `assets/vnv-333-ticker.js`, `vnv-ticker-autopopulate.js`, `vnv-header-autopopulate.js`, `vnv-class-tools-toolbar.js`, `vnv-ecosystem-toolbar.js`, `vnv-language.js`, `vnv-support.js` on 2026-12-29.

The gateway root is a special case with its native ticker. For **Ditty**, a non-gateway music page, the canonical engines are mounted in order by their original scripts; no copies of their implementations were added.

## Root cause and scope
The screenshot of `song-structure.html` at fully zoomed-out desktop resolution revealed the **Current song** desk rendered *above* the Song Structure hero. `active-song-panel.js` unconditionally used `main.insertBefore(panel,main.firstChild)`. This change anchors the shared desk *after* `main > .hero` or `main > .page-head`, preserving all audio, timeline, import and storage behavior.

Ditty `index.html` and `song-structure.html` had separate hand-authored headers but did not mount the universal ticker pair or VNV header/menu/translator. This pilot replaces those two headers with the exact shared authority. Both routes preserve their tools, internal navigation and existing default-light/theme-toggle behavior.

## Intended topological order
1. 333 network ticker (shared)
2. AutoPopulate ticker (shared)
3. Universal identity header with branched hamburger and embedded translator slot (shared)
4. Centered breadcrumb (Ditty-specific navigation, not an alternative header)
5. Charcoal hero: Cinzel eyebrow 33px / title 66px / descriptive text 24px
6. Local workspaces, including shared current song desk **after** hero
7. Footer, universal support and two lower fixed toolbars

The toolbar adapter `ditty-vnv-shell.js` supplies six music-specific links via the **existing** `KhaemenesClassToolsConfigV1` configuration API; otherwise the default high-school route guard would exclude Ditty. It does not implement the universal dock itself. The right ecosystem toolbar is the shared engine.

## Safety boundaries and staged rollout
- Pilot on **Ditty index and Song Structure only**. Other Ditty pages have not been certified or migrated. Avoid blanket rollout until live review.
- Do not alter the master VNV gateway's protected `index.html` or copy its huge inline implementation.
- Shared scripts are loaded from the VNV origin. If unavailable, Ditty deliberately does not construct a counterfeit replacement menu; music workspaces remain accessible.
- No modifications to .ditty format, song storage, mixing, editing algorithms or recording permissions.
- If the official header has unexpected colors, menu layering, toolbar collisions or translator placement under dark mode, fix via scoped styling/configuration rather than copying the shared scripts.

## Verification before merge
`node tests/ditty-shell.test.cjs` then run the existing Ditty regression suites. Visual QA in Mac Chrome at 100% and zoomed out, and mobile/tablet at normal zoom:
- Exactly two tickers, 333 first, both pause/resume independently.
- Exactly one header and one keyboard-accessible branched hamburger, with menu above tickers.
- Embedded translator usable with actual counts and no duplicated translator.
- Lower-left Tools opens the six **music** shortcuts; lower-right ecosystem controls have matched geometry and work.
- Header/hero/footer spacing, readable font sizes, no overlap with fixed controls; right sidebar and current song still operate.
- Song Structure first visible content is the hero, then Current Song, then arrangement editor.
- Switch Ditty appearance toggle light↔dark, refresh, back navigation and translator behavior.
- Verify original recorder, portable .ditty, waveform editing, mix export and existing navigation unchanged.

**Status:** source-level PR prepared; browser and Node QA not yet executed.
