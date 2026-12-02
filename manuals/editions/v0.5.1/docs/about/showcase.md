---
title: Case Guide
linkTitle: Cases
description: Find the OINK production case closest to your documentation, book, landing page, or interactive tool.
weight: 20
search_keywords: [case guide, showcase, examples, production sites, Pigsty, who uses OINK]
aliases:
  - /docs/about/examples/
---

The canonical [Case library](/case/) turns thirteen production OINK sites into
short, reusable implementation patterns. The home page mirrors all twelve
external deployments; the library adds this documentation site itself as a
thirteenth, self-referential case and gives every site a focused page.

Use this guide when you know the shape of the site you want to build. Follow a
case for its architecture and trade-offs, then use the linked documentation for
the exact configuration. Counts in individual cases describe the audited
snapshot rather than a permanent property of a live site.

## Choosing a starting point {#choosing-a-starting-point}

- For a conventional product manual, begin with [PIG](/case/pig/) or
  [SOW](/case/sow/).
- For a large migration, compare [SILO](/case/silo/) and
  [pgsql.cc](/case/pgsql-cc/).
- For a book, compare [TPME](/case/tpme/) with the more elaborate
  [DDIA](/case/ddia/) implementation.
- For a landing or interactive site, start with [pgsty.com](/case/pgsty-com/)
  or [Capslock](/case/capslock/).
- For the broadest reference, use [OINK Docs](/case/oink/).

The theme repository's `tests/site/` is an internal CI fixture, not a starter
template. Its pages exist to exercise rendering behavior; the production cases
above are the better design references.

→ [Browse all cases](/case/) · [Quick start](/docs/start/) · [Repository tour](/docs/start/anatomy/)

## Distribution documentation {#pigsty-sites}

### [pigsty.io](/case/pigsty-io/) {#pigsty-io}

This very large English site combines a distribution manual, editorial blog,
extension catalog, taxonomies, version navigation, and pricing landing pages.

### [pigsty.cc](/case/pigsty-cc/) {#pigsty-cc}

This Chinese peer is deployed as an independent single-language site. This
approach is useful when each language corpus has become a separate product.

### [pgsty.pro](/case/pgsty-pro/) {#pgsty-pro}

This bilingual version archive renders many release pages from reusable,
structured release data.

## Product documentation {#product-sites}

### [PIG](/case/pig/) {#pig-pgsty-com}

This compact bilingual CLI manual has a data-driven home page and a much larger
companion blog.

### [SOW](/case/sow/) {#sow-pgsty-com}

This bilingual operations manual has a dedicated download content type that uses
release metadata.

### [SILO](/case/silo/) {#silo-pgsty-com}

This large upstream migration uses a checked manifest to generate bilingual
documentation navigation.

### [PG Exporter](/case/pg-exporter/) {#exp-pgsty-com}

This metrics manual combines generated navigation, a structured catalog, and
system fonts.

## Books {#book-sites}

### [Designing Data-Intensive Applications](/case/ddia/) {#ddia-vonng-com}

This multilingual, multi-edition book is the strongest example of numbered
figures, cross-references, chapter navigation, and indexes.

### [The Product-Minded Engineer](/case/tpme/) {#tpme-vonng-com}

This focused bilingual publication needs only OINK's Book shell.

## Aggregate, landing, and custom sites {#other-sites}

### [pgsql.cc](/case/pgsql-cc/) {#pgsql-cc}

An aggregate operations library where several upstream manuals and partially
translated language trees share one search and visual system.

### [pgsty.com](/case/pgsty-com/) {#pgsty-com}

This small bilingual corporate site shows how OINK can primarily serve as a
data-driven landing-page system.

### [Capslock](/case/capslock/) {#capslock-vonng-com}

A two-page-per-language project whose custom shell hosts an interactive,
data-driven configuration generator.

### [oink.pgsty.com](/case/oink/) {#oink-pgsty-com}

This full reference site contains public documentation, live component examples,
design contracts, multiple content shells, and regression coverage in one repository.

OINK {{< param version >}} · [Source manuscript](https://github.com/pgsty/oink.pgsty.com/blob/{{< param manuscript >}}/content/docs/about/showcase.md)
