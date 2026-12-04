---
title: Design proposals and PRDs
linkTitle: Proposals
description: OINK product requirements and designs under review, with the scope of each proposal.
weight: 80
icon: fa-solid fa-compass-drafting
no_list: true
cascade:
  search_boost: 0.35
search_keywords: [proposal, PRD, design draft, roadmap, RFC]
design_kind: proposal-index
design_status: active
---

> [!WARNING] Non-normative material
> A proposal describes behavior that may not exist. The contracts, accepted
> decisions, implementation, and owning checkers define current behavior.
> Never use a proposal as a configuration reference.

This section contains the authoritative OINK product requirement documents,
RFC-style designs, and unresolved maintainer proposals. Do not create a local
`plan/`, `plans/`, `proposal/`, or parallel design tree in the theme repository
or the documentation repository.

## Active proposals {#active-proposals}

| Proposal                                                                 | Current boundary                                                                                                     |
| ------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------- |
| [Local search without Lunr](/docs/design/proposals/local-search-engine/) | Accepted for v1.6.0. All three stages ship in v1.6.0 (scanning BM25 engine with CJK bigrams, split index with staged loading of page text, and fields as search entries) and now live in the [Shell](/docs/design/shell/#search-engine) and [Components](/docs/design/components/#steps-cards-fields-and-tables) contracts; open tuning questions and a later database backend remain non-normative |
| [Backlinks and knowledge graph](/docs/design/proposals/knowledge-graph/) | G1 (static backlinks) is accepted, implemented on the theme's main branch, and ships with OINK 0.8.0; the local and global graphs (G2/G3) remain draft |
| [Media convergence](/docs/design/proposals/media-convergence/)           | Partially implemented; the media-result contract and Landing resource metadata shipped, M3 resolved for native-image processing, retirement (M4) open |
| [Theme roadmap: the Sass exit and the next product stage](/docs/design/proposals/theme-roadmap/) | Draft for R1–R3, drafted 2026-11-21. R0 is accepted for v1.6.0: plain CSS assembled by Hugo with no compiler, SCSS hooks retired, and Bootstrap JS removed; no other stage accepted. Orders the exit from Hugo's removed LibSass, small reader gaps, version lifecycle, and a static API reference |
| [Content components expansion](/docs/design/proposals/content-components-expansion/) | Accepted and shipped in v1.7.0. All six components — [Timeline](/docs/design/proposals/component-timeline/), [Update](/docs/design/proposals/component-update/), [Social posts](/docs/design/proposals/component-social/), [Video](/docs/design/proposals/component-video/), [Audio](/docs/design/proposals/component-audio/), and [Map](/docs/design/proposals/component-map/) — expand the catalog from 21 to 27 components with no new shortcode (quoted social posts use `> [!SOCIAL]` in v1.8.0), one fence (`map`), and branches in the image, blockquote, and heading hooks; normative behavior now lives in the [Components](/docs/design/components/#timeline-media-social-and-maps) and [Architecture](/docs/design/architecture/#configuration-and-diagnostics) contracts |
| [OINK CLI and the next product stage](/docs/design/proposals/oink-cli-roadmap/) | Independent Go repository and first-stage boundary accepted; local CLI candidate implemented, not publicly released; later theme, migration, adoption, versioning, OpenAPI, and platform stages remain proposals |
| [Visual presets and appearance switching](/docs/design/proposals/visual-presets/) | Paper/Slate ship in v1.2.0 and all six presets (`paper`, `slate`, `github`, `ink`, `news`, `terminal`) ship in v1.8.0 (see [Ink and Terminal stabilization](/docs/design/proposals/ink-terminal-stabilization/)); GitHub, Ink, News and Terminal remain explicit opt-ins; see the accepted decision and dated acceptance record |
| [Ink and News: the written page and the printed page](/docs/design/proposals/ink-news-presets/) | Written 2026-11-28 and partly implemented in OINK v1.8.0. Ink is the written style (Kai and Fangsong, Palatino, headings at text weight, two inks) and News the printed style (newsprint, rules, one spot color), with gold-on-indigo and darkroom dark modes; Japanese and Korean stacks, a kicker and Blog list columns remain open |
| [oink: preview and multi-version serving](/docs/design/proposals/oink-serve/) | Draft PRD (v2 redesign), 2026-11-28. One lean `oink` binary orchestrating official Hugo for local preview, Git-aware multi-version serving behind Cloudflare CDN (with `oink freeze` for pre-breaking legacy versions, client-side `versions.json`, HTTP SEO headers, scoped SQLite FTS5, and Brotli-packed `.oink` archives for Crib); ACL/auth/comments deferred; would supersede the CLI contract if accepted; nothing is implemented |
| [Spec boards: GitHub-aligned issues in Markdown](/docs/design/proposals/spec-boards/) | Draft PRD, second revision, 2026-12-03. A `spec` content type that keeps GitHub-style issues as numbered Markdown files: GitHub's seven issue statuses and their categories, issue types, issue fields, the nine default labels, milestones, sub-issues, dependencies and issue templates in front matter. A fixed board layout puts documents such as RULE and ARCH at the top and every issue in one flat `issues/` directory; the four-digit number prefix is enforced at creation, on every build and optionally before a merge. Board, Table and Roadmap views are built statically. This Design section is the planned first board (42 numbered records); nothing is implemented |
| [Roles: audience spaces, role switching and version comparison](/docs/design/proposals/roles/) | Accepted (v2 revision, 2026-12-04) with a local candidate implementation awaiting release. Native Hugo roles act as autonomous audience spaces: empty matrix sites drop out of navigation and redirect to the role entry, `params.ui.roles` configures labels, listing and indexing (including automatic empty `sitemap.xml`), `C` cycles roles, cross-role links support explicit `/<role>/` paths and default-role fallback with unlisted-role leak warnings, `roles` filters menus/commands/links/versions, prefixed search indexes and unlisted browsing history stay confined, and `V` opens version Duo View with linked version/language menus; `oink-cli` mount validation follow-up remains open |
| [Language suggestion: offer this page's translation in the reader's language](/docs/design/proposals/language-suggestion/) | Draft PRD, 2026-12-04; nothing is implemented. When the browser's preferred language differs from the page and the page has a translation in it, a dismissible bar written in that language appears at the top of the content in the first frame, with no layout shift. No redirect, network request or cookie; closing silences that language for 365 days per origin, and an explicit language choice comes first. Industry evidence from Apple, GitHub Docs, MDN, Microsoft Learn, Google Cloud and Shopify; six open decisions, including default-on |

Component refinement, unified diagram reading and local search refinement ship in 1.4.0 and now live under [accepted decisions](/docs/design/decisions/). Translation comparison ships in 1.5.0 as an [accepted decision](/docs/design/decisions/document-comparison/); its draft is retired.

The table-reading draft is also retired: the [accepted decision](/docs/design/decisions/large-table-reading/)
and [component contract](/docs/design/components/#table-reading) define the narrower,
`.expand` behavior released in OINK 1.4.0.

The bulk agent-index proposal was retired after its outputs were released.
[Architecture](/docs/design/architecture/#outputs-and-runtime) defines the accepted
behavior. [Agent-ready output](/docs/customize/agents/) gives the user steps.
The Book publication proposal was retired after `BookManifest` and the
EPUB/PDF tools were released. The accepted behavior is documented in
[Architecture](/docs/design/architecture/#outputs-and-runtime) and
[Writing a book](/docs/write/book/#print); dated downstream adoption evidence
is recorded in [Consumer evidence](/docs/design/research/consumer-evidence/#publication-adoption).
Pending consumer adoption does not keep an upstream design proposal active.
Git history retains both proposal drafts.

The generated-configuration-schema proposal completed its lifecycle and was
retired: [Configuration](/docs/customize/config/#editor-schema) defines the
required behavior, the
[generated configuration schema decision](/docs/design/decisions/config-schema/)
records the accepted rationale, and Git history retains the draft text.

## CLI workspaces and adapters {#cli-maintenance-candidate}

Explicit workspaces and optional adapters remain in the current reduced CLI.
The [current contract](/docs/design/decisions/cli/#workspace-registry) defines the command boundary,
and the [R1–R8 and A18 record](/docs/design/research/2026-10-03-cli-maintenance-acceptance/)
preserves the historical acceptance evidence. The finite maintenance
roadmap remains retired from active navigation.

## Where a new PRD goes {#where-a-new-prd-goes}

Create one English-primary page and its Simplified Chinese peer:

```text
content/docs/design/proposals/<slug>.md
content/docs/design/proposals/<slug>.zh.md
```

Use explicit, stable English heading IDs in both files. Keep code, keys, paths,
versions, and API names unchanged in Chinese. A proposal begins with visible
draft status and includes:

1. status, owner, date, and affected contract surface;
2. context and evidence;
3. goals and explicit non-goals;
4. proposed behaviour and output/accessibility/security boundaries;
5. compatibility and migration impact;
6. implementation and owning-checker plan;
7. acceptance criteria and open decisions;
8. a decision log for later changes to the proposal itself.

For a large experiment, you may add a dated page under
[`../research/`](/docs/design/research/). Keep temporary logs and generated
artifacts outside Hugo content and Git.

## Lifecycle {#lifecycle}

```text
draft proposal
    ├── rejected/superseded → remove from the active tree; preserve Git history
    └── accepted
          ├── implementation + owning checker
          ├── affected EN/ZH contract
          ├── accepted Design decision when rationale is durable
          └── changelog, migration, and user docs when their audiences need them
```

Acceptance does not make the PRD a second contract. Move accepted behavior
to the owning contract, stable rationale to Decisions, and user steps to the
applicable guide, then retire the proposal from active navigation.

## Review gate {#review-gate}

Before implementation, confirm that the proposal does not duplicate an existing
shell, resolver, component family, or data authority. If the design changes
during implementation, update this bilingual proposal before changing the code.
Acceptance requires the focused theme checker and the real documentation site.
It also requires rendered EN/ZH, applicable outputs, accessibility checks, and
responsive review.

## Read-only Studio candidate {#cli-studio-candidate}

Studio is removed from the current CLI on 2026-10-04. Use `oink dev`,
an ordinary editor, and structured `inspect`/`check` reports. The
[R7 record](/docs/design/research/2026-10-03-cli-maintenance-acceptance-r6-r8/#r7)
preserves historical acceptance of the earlier browser implementation.

## Reviewed editing {#cli-editing-candidate}

General source editing is removed from the current CLI. Guarded `new`,
`move`, review records, and baseline plans remain. Old editing plans are
rejected. The [R8 record](/docs/design/research/2026-10-03-cli-maintenance-acceptance-r6-r8/#r8)
remains historical evidence rather than the current command API.
