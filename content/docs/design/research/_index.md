---
title: Design research
linkTitle: Research
description: Dated experiments and consumer evidence that inform OINK design decisions.
weight: 70
icon: fa-solid fa-flask
no_list: true
cascade:
  search_boost: 0.35
search_keywords: [design research, evidence, experiment, consumer survey, Hugo]
design_kind: research-index
design_status: active
---

> [!NOTE] Dated research records
> Research records capture measurements, inputs, and tool versions from specific studies. Current behavior is defined by the [Design contracts](/docs/design/) and the [toolchain contract](/docs/design/architecture/#hugo-toolchain).

Publish research in the Design tree only when another maintainer can inspect
its method, understand its scope, and repeat the applicable check.
Keep raw agent transcripts, temporary build logs, and local absolute paths out
of research records.

## Research map {#research-map}

| Record                                                                                       | Evidence                                                                           |
| -------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| [Goldmark block attributes](/docs/design/research/goldmark-attributes/)                      | Render-hook visibility and CommonMark container limits on the historical Hugo versions recorded in the study |
| [Consumer and migration evidence](/docs/design/research/consumer-evidence/)                  | A dated corpus survey plus deterministic Book migration results                    |
| [Comprehensive review, 2026-08-26](/docs/design/research/2026-08-26-comprehensive-review/)   | Implementation, configuration, output, security, test, performance, and doc audit  |
| [Community issue and PR review, 2026-09-19](/docs/design/research/2026-09-19-upstream-review/) | Reproductions, PR acceptance advice, and remedies for sidebar, focus, and search feedback |
| [OINK 1.1 release review, 2026-09-20](/docs/design/research/2026-09-20-release-review/) | Five runtime repairs, documentation readiness, validation evidence and publication boundaries |
| [CLI acceptance snapshot, 2026-09-29](/docs/design/research/2026-09-29-cli-acceptance/) | Executed Starter, real-site, offline, upgrade, and reproducible-archive checks for the local CLI candidate |
| [Visual preset acceptance, 2026-10-05](/docs/design/research/2026-10-05-visual-presets-acceptance/) | Paper/Slate local implementation, actual output and bounded browser evidence |
| [Ink and Terminal experiment, 2026-10-05](/docs/design/research/2026-10-05-ink-terminal-experiment/) | Explicit experimental presets, design tradeoffs and real-site verification |
| [OINK 1.2 pre-release review, 2026-10-05](/docs/design/research/2026-10-05-v1-2-release-review/) | Final local candidate checks, cleanup, local resources, compatibility and publication boundaries |
| [CLI maintenance acceptance, 2026-10-03](/docs/design/research/2026-10-03-cli-maintenance-acceptance/) | Historical R1–R8 and A18 source-bound runtime and archive evidence |
| [Theme review, 2026-10-13](/docs/design/research/2026-10-13-theme-review/) | Reproduced output and interaction defects, repairs, and local validation scope |
| [Component refinement, 2026-10-25](/docs/design/research/2026-10-25-component-refinement/) | Final component acceptance, 409 Chromium tests, targeted three-engine visual review, CSS/JS size comparison, and separate gallery baseline failures |
| [Document comparison, 2026-10-29](/docs/design/research/2026-10-29-document-comparison/) | Dated source review behind the [translation comparison decision](/docs/design/decisions/document-comparison/); historical, not the released contract |
| [Review repairs, 2026-11-06](/docs/design/research/2026-11-06-review-repairs/) | Reproduced v1.5.0 defects, bounded development repairs, validation and remaining work |
| [OINK 1.5.1 readiness, 2026-11-06](/docs/design/research/2026-11-06-v1-5-1-release-review/) | Three repaired candidate regressions, owning checks, browser acceptance, publication evidence and release gates |
| [Dependency acceptance, 2026-11-11](/docs/design/research/2026-11-11-dependency-acceptance/) | Dependency migration, interaction and failure-path repairs, three-engine acceptance and publication boundaries |
| [Theme architecture review, 2026-11-30](/docs/design/research/2026-11-30-architecture-review/) | Module and state ownership, refactoring evidence and remaining decisions |
| [Map basemaps, 2026-12-01](/docs/design/research/2026-12-01-map-basemaps/) | Two published reading pages, regional raster delivery, and vector rendering and failure behavior in PR #61 |
| [Gap review, 2026-12-02](/docs/design/research/2026-12-02-gap-review/) | Build cost and page weight on two sites, unused Hugo and Docsy capabilities, and reader, version, search, agent and SEO gaps in the theme source |
| [Search indexing for versioned manuals, 2026-12-04](/docs/design/research/2026-12-04-versioned-documentation-seo/) | Indexing signals across 17 archives, three publishers’ practices and criteria for choosing a canonical |
| [OINK 1.9.0 candidate acceptance, 2026-12-05](/docs/design/research/2026-12-05-v1-9-0-acceptance/) | Fixes since v1.8.0, cross-platform checks, whole-site build costs and release gates |

## Publication rules {#publication-rules}

A research record states its date, inputs, applicable versions, method, result,
and known limits, with changing counts labeled as snapshots. External framework
comparisons should be refreshed from primary sources before publication and
focus on conclusions that affect OINK.

When a result becomes an accepted product choice, link it from an accepted
[decision](/docs/design/decisions/). If it proposes behavior that does not exist,
move the design question to [Proposals](/docs/design/proposals/).
