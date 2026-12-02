---
title: Unified diagram reading
description: Shared Mermaid and local PlantUML viewing, source export and demand loading.
design_kind: decision
design_status: accepted
decision_date: 2026-10-26
aliases:
  - /docs/design/proposals/diagram-reading/
date: 2026-10-25
---

> [!NOTE] Accepted in OINK 1.4.0
> Shared diagram viewing, source export and demand loading ship in 1.4.0.
> Components, Architecture and browser printing own the behavior.

## Context {#context}

Before this change, Mermaid had a pan/zoom dialog but loads its engine at page startup and
renders a second SVG for the dialog. Local PlantUML loads both engines at startup
and offers only horizontal scrolling. Both preserve authored source.

## Scope {#scope}

Share the existing dialog and styles, source viewing/copy, and standalone SVG
download. Defer large engines and rendering until a diagram is within 320px of
the viewport. Do not change pinned libraries, server-mode PlantUML, other diagram
families, the CLI, or ordinary consumers' Hugo-only build requirements.

## Behavior and boundaries {#behavior}

One lightweight scheduler serializes both engines on the main thread. Each engine
loads once. Hidden or zero-width containers wait until visible. Theme changes
invalidate old results; the open viewer retains its reading position. The viewer
reuses a rendered snapshot, supports touch pan/pinch, wheel and keyboard controls,
fit, Escape, focus restoration and reduced motion. Source is available even after
an error. Copy and export report failure, and downloads report initiation only.

PlantUML stays in Blob images; its SVG is never inserted into the live DOM. SVG
exports embed their styling, remove active content and reject external resource
dependencies. No includes, themes or optional libraries are downloaded. Browser
printing shows a rendered diagram or readable source synchronously; it cannot wait
for an asynchronous engine in `beforeprint`. Dedicated Print, Markdown and RSS
retain their existing source fallback.

## Compatibility {#compatibility}

No configuration or build step is added. Local PlantUML remains opt-in; explicit
endpoints retain the legacy renderer. Without IntersectionObserver, bounded
scroll/resize checks perform the same visibility test. Source survives disabled
JavaScript and blocked assets.

## Implementation and acceptance {#acceptance}

Extract shared scheduling and viewing from `assets/js/mermaid.js`; retain engine
adapters and the existing dialog partial. Update focused output checkers, runtime
tests, real EN/ZH documentation and browser tests. Verify multiple and wide
diagrams, hidden tabs/disclosures, rapid themes, errors, blocked resources,
source fidelity, standalone exports, touch, keyboard, accessibility and printing.
Compare requests before/after.

## Decision log {#decisions}

- 2026-10-25: Initial bounded design. Main-thread serialization and Blob isolation
  are retained. Immediate browser printing uses source for unrendered figures.
  Local implementation and focused browser acceptance are complete; broader site
  validation is recorded with the delivery evidence. This behavior ships in OINK 1.4.0.
- 2026-12-02 (Unreleased) — Consecutive diagrams each showed a Source row between
  the figures. Once a diagram renders, readers can open the existing viewer to
  read or copy its source. Inline source remains available during loading, after
  a rendering failure and when the viewer is unavailable.
  [Diagram controls](/docs/design/components/#diagram-controls)
