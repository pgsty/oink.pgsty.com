---
title: Case Guide
linkTitle: Cases
description: Find the OINK production case closest to your documentation, book, blog, catalog, or community site.
weight: 20
search_keywords: [case guide, showcase, examples, production sites, community sites, PG.CENTER, PostgreSQL manuals, Apache HugeGraph, Pigsty, who uses OINK]
aliases:
  - /docs/about/examples/
---

The quickest way to design an OINK site is to find a live one shaped like
yours and see how it was built. The [case library](/case/) documents 72 of
them: 39 vetted independent community sites and 33 from the PGSTY and Vonng
ecosystem, this documentation site included. Each case links to the live site
(and to its source repository where that is public), explains the design and
its trade-offs, and separates the code the site wrote itself from what the
theme provides. Read
the case for the architecture, then follow its links to the guides for exact
configuration. Page counts and similar figures come from the snapshot taken
when the case was written.

## Choosing a starting point {#choosing-a-starting-point}

- A branded open-source project: look at
  [Apache HugeGraph](/case/apache-hugegraph/), [Cortrix](/case/cortrix/),
  [Xue](/case/xue/), [Stashix](/case/stashix/), [Tasklane](/case/tasklane/)
  or [Barn](/case/barn/).
- A conventional product manual: start with [GPUWorks](/case/gpuworks/),
  [CheeseSec Docs](/case/cheesesec-docs/), [AGW](/case/agw/), [PIG](/case/pig/)
  or [SOW](/case/sow/).
- A large multilingual or migrated corpus: compare
  [PG.CENTER](/case/doc-pg-center/), [Pigsty Docs Archive](/case/doc-pigsty-io/),
  [SILO](/case/silo/), [OPIC](/case/opic/) and [Red Hat CAI](/case/redhat-cai/).
- A book or course library: compare [SSG Book](/case/ssg-book/),
  [Designing Virtual Worlds](/case/vgbaike-dvw/), [PMPP 5th Ed](/case/pmpp5-zh/),
  [PG Feature Books](/case/feat-pgsql/), [TPME](/case/tpme/) and
  [DDIA](/case/ddia/), or see [PG Internal](/case/pg-internal/) for a
  single-language edition.
- A personal blog or digital garden: compare [VONNG](/case/vonng-com/),
  [Zhang Muchuan](/case/zhangmuchuan/), [Yongjie Xue](/case/yongjiexue/),
  [Nekonull's Garden](/case/nekonull/) and [KK's Blog](/case/spin6lock/).
- A standard, an archive or a queryable dataset: look at
  [Cloud Exit](/case/cloudexit/), [Feng Zhenbiao Archive](/case/fzb/) or
  [ext.pgsty.com](/case/pgext-cloud/).
- A landing page or an interactive tool: start with
  [pgsty.com](/case/pgsty-com/), [CASSA](/case/cassa/) or
  [Capslock](/case/capslock/).
- The broadest reference of all: [OINK Docs](/case/oink/).

Start the site itself from the [Starter](/docs/start/), not from the theme
repository's `tests/site/`: that folder is a test fixture whose pages exist to
exercise rendering edge cases, not a design to copy.

## Third-party and community sites {#community-sites}

### [Apache HugeGraph](/case/apache-hugegraph/) {#apache-hugegraph}

This Apache Software Foundation full-stack graph database platform applies a
custom brand hero on OINK Slate across nearly 300 bilingual English and Chinese
documentation pages.

### [Cortrix](/case/cortrix/) {#cortrix}

Open-source semantic storage and memory docs for AI agents on OINK Slate,
combining `{.wide .expand}` reference tables, Mermaid diagrams, and OpenAPI
specs under `/docs/`.

### [GPUWorks](/case/gpuworks/) {#gpuworks}

Bilingual GPU compute management documentation built with OINK and hosted as
versioned release manuals on Read the Docs across more than 360 pages.

### [Red Hat AI Services (CAI)](/case/redhat-cai/) {#redhat-cai}

This Red Hat AI Services Business Unit team portal configures eight languages on
OINK Paper and pairs with companion OpenShift AI field manuals.

### [CheeseSec Docs](/case/cheesesec-docs/) {#cheesesec-docs}

96-page bilingual security product manual covering CheeseWAF and plugins
directly inside OINK's three-column reading shell.

### [Xue](/case/xue/) {#xue}

Specifications and developer documentation for a browser weather, radar, and
satellite viewer using Zarr v3, WebGL, and Rust/wasm—mounting plain repository
Markdown through a Hugo content adapter alongside `rustdoc` API pages.

### [Stashix](/case/stashix/) {#stashix}

This self-hosted comic and manga library website uses OINK's high-contrast Ink
preset with a custom violet accent, announcement bar, and dark product preview.

### [Tasklane](/case/tasklane/) {#tasklane}

TypeScript background-task runtime website and 49-page Diátaxis documentation
hub on OINK Slate with an asymmetric architecture hero.

### [AGW](/case/agw/) {#agw}

This self-hosted AI Agent Workspace and Gateway keeps its centered product site
and 96 bilingual documentation pages inside the `site/` directory of its main
application repository.

### [CASSA](/case/cassa/) {#cassa}

This Australian university student association site uses OINK's centered landing
hero for membership onboarding, timelines, club news, and merchandise.

### [SSG Book](/case/ssg-book/) {#ssg-book}

*Static Site Generators in the Age of AI* uses OINK's dark-mode Book shell,
lecture slides, learning paths, and playground under a clean subpath deployment.

### [Designing Virtual Worlds](/case/vgbaike-dvw/) {#vgbaike-dvw}

Author-authorized Chinese edition of Richard Bartle's *Designing Virtual Worlds*
mounted at `/dvw/` with cover artwork and whole-book print.

### [CAI Field Manual Library](/case/cai-field-manual-library/) {#cai-field-manual-library}

Red Hat AI Services aggregated bookshelf site that mounts multiple OpenShift AI
manual repositories over a shared Hugo Module layered on OINK.

### [CAI Field Manual for MaaS](/case/cai-field-manual-maas/) {#cai-field-manual-maas}

36-page Red Hat OpenShift AI Models-as-a-Service operational field manual on
OINK Paper, pairing Kustomize manifests and status gates with command-level
verification steps.

### [CAI Migration Field Manual](/case/cai-field-manual-migration/) {#cai-field-manual-migration}

15-page Red Hat OpenShift AI 2.25 to 3.5 in-place migration runbook ordered by
execution sequence with built-in break-fix paths.

### [pgcli](/case/pgcli/) {#pgcli}

218-page bilingual PostgreSQL instance manager and Patroni operations manual on
OINK Paper deployed to Cloudflare Pages.

### [OPIC](/case/opic/) {#opic}

Bilingual Open Intelligent Computing platform site that migrated from Docusaurus
3 to single-binary Hugo + OINK with local BM25 Chinese search.

### [YourBuddy](/case/yourbuddy/) {#yourbuddy}

Desktop macOS AI workbench product site combining a centered landing hero,
plugin documentation, and release downloads.

### [CC4PM Docs](/case/cc4pm/) {#cc4pm}

89-lesson Chinese AI coding course documentation site built on OINK, including a
dedicated curriculum module teaching OINK site building.

### [kbdiag](/case/kbdiag-docs/) {#kbdiag-docs}

62-page bilingual KingbaseES command-line diagnostics manual bootstrapped
directly from OINK Starter.

### [ansible-vms](/case/ansible-vms/) {#ansible-vms}

Bilingual KVM and libvirt virtual machine automation manual on OINK Paper
sharing a sibling family design with `pgcli.pages.dev`.

### [Modern Front-End Engineering](/case/frontend-book/) {#frontend-book}

63-page open-source front-end engineering textbook on OINK Book pairing
chapters, lecture slides, learning paths, and a playground.

### [OOD & Agile Book](/case/ood-agile-book/) {#ood-agile-book}

65-page postgraduate software engineering textbook combining manuscript
chapters, companion code, syllabus, and slides on OINK Book.

### [Turing Award Lectures](/case/turing-lectures/) {#turing-lectures}

Chinese archive of 42 ACM Turing Award lectures (1966–2024) and 100+ Turing
papers rendered with OINK's build-time KaTeX math and `hypothes.is`.

### [PMPP 5th Ed](/case/pmpp5-zh/) {#pmpp5-zh}

27-chapter Chinese-English parallel reading edition of *Programming Massively
Parallel Processors* using OINK Duo View across 230 aligned anchors.

### [System Design Notes](/case/system-design-notes/) {#system-design-notes}

This 28-chapter Chinese study guide mounts numbered chapters directly into
OINK's Book reading shell with local Chinese search.

### [Growth Hacker Notes](/case/growth-hacker-notes/) {#growth-hacker-notes}

Searchable written edition of a 41-episode video course transcribed with FunASR
and structured into seven chapters on OINK.

### [Selected Works Reader](/case/maoxuan/) {#maoxuan}

229-article five-volume classical reading edition showcasing archival Paper
typography, book-style dotted TOCs, clickable endnotes, and locally subsetted
CJK fonts.

### [Zhang Muchuan](/case/zhangmuchuan/) {#zhangmuchuan}

Personal essay and translation blog layering a custom Paper, Ink, and Vermilion
editorial design and seal mark over OINK while keeping all four visual presets.

### [Zhuifeng Notes](/case/88ok/) {#88ok}

Banking architecture and payment clearing personal hub on OINK Paper with custom
SVG hero art and browser-local PlantUML across 95 pages.

### [Yongjie Xue](/case/yongjiexue/) {#yongjiexue}

Bilingual distributed systems, database, and AI engineering blog on OINK Slate
with multi-column navigation and custom hero artwork.

### [Sanbei's Blog](/case/sanbei-blog/) {#sanbei-blog}

This popular Go engineering and AI coding blog pairs dated essays with a
structured AI playbook section on OINK Paper.

### [Nekonull's Garden](/case/nekonull/) {#nekonull}

This bilingual personal engineering blog and digital garden organizes 144
long-form essays, short shares, and TIL notes behind a typography-led landing
page.

### [karmine's notes](/case/dirtyfrag-blog/) {#dirtyfrag-blog}

English security operations and detection engineering blog migrated from
Blowfish to OINK Slate with every existing URL preserved.

### [Homelab IaC](/case/homelab-iac/) {#homelab-iac}

This Proxmox cluster Terraform and Ansible operations manual co-locates docs
with infrastructure code and publishes HTML, Markdown, and `llms.txt` together.

### [Vianlex's Wiki](/case/vianlex-wiki/) {#vianlex-wiki}

This 150-page personal software engineering knowledge base uses landing cards
to route readers straight into deep backend documentation trees.

### [KK's Blog](/case/spin6lock/) {#spin6lock}

217-post Chinese engineering blog migrated from Jekyll to OINK Paper using a
clean chronological list-first homepage.

### [YHY Study Website](/case/yhy-website/) {#yhy-website}

Bilingual robotics and AI study hub with a bespoke dark pixel-terminal hero,
shared Giscus comments across hosts, and Obsidian-to-OINK notes.

### [Zhangyi's Notes](/case/zhangyi-page/) {#zhangyi-page}

Bilingual personal engineering log on Cloudflare Pages demonstrating pinned Hugo
builds and dual human/agent Markdown publishing.

## Distribution documentation {#pigsty-sites}

### [pigsty.io](/case/pigsty-io/) {#pigsty-io}

This very large English site combines a distribution manual, editorial blog,
extension catalog, taxonomies, version navigation, and pricing landing pages.

### [pigsty.cc](/case/pigsty-cc/) {#pigsty-cc}

This Chinese peer is deployed as an independent single-language site. This
approach is useful when each language corpus has become a separate product.

### [doc.pigsty.io](/case/doc-pigsty-io/) {#doc-pigsty-io}

This historical archive publishes thirty bilingual Pigsty manual editions from
`v1.0` to `v4.7` in one repository using OINK 1.9 native Hugo versions and
side-by-side comparison.

### [pgsty.pro](/case/pgsty-pro/) {#pgsty-pro}

This bilingual version archive renders many release pages from reusable,
structured release data.

### [PG.CENTER](/case/doc-pg-center/) {#doc-pg-center}

The [project directory](/case/doc-pg-center/#directory) lists 33 PostgreSQL
projects. Filter by project or task, then open a manual or a specific version.
PG.CENTER hosts 306 editions for 25 projects and links to the other eight on
their own sites. The portal supports eight languages, including right-to-left
Arabic.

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

### [Piglet](/case/piglet/) {#piglet-run}

This agentic Postgres runtime product site pairs an asymmetric dark terminal
hero with concise bilingual setup documentation.

### [Barn](/case/barn/) {#barn-pgsty-com}

This bilingual manual for local Linux labs and native macOS VMs combines warm
editorial hero artwork with terminal quick-start previews, docs, and a blog.

### [Vchord](/case/vchord/) {#vchord-pgsty-com}

This 366-page bilingual manual for PostgreSQL vector and BM25 search extensions
pairs technical architecture diagrams with benchmark comparisons and downloads.

### [Mooncake](/case/mooncake/) {#mooncake-pgsty-com}

This bilingual manual for PostgreSQL columnstore and Apache Iceberg lakehouse
tables shares a diagram-led product identity with sibling PGSTY extension sites.

### [Crib](/case/crib/) {#crib-pgsty-com}

This focused Chinese product site for a native macOS offline PostgreSQL docs
app pairs a centered Paper hero with a full-width dark app showcase.

### [Capslock App](/case/caps-pgsty/) {#caps-pgsty-com}

This bilingual native macOS utility site expands on the two-page configurator
with a centered hero, visual keymap diagram, docs, blog, and downloads.

## Books and training {#book-sites}

### [Designing Data-Intensive Applications](/case/ddia/) {#ddia-vonng-com}

This multilingual, multi-edition book is the strongest example of numbered
figures, cross-references, chapter navigation, and indexes.

### [The Product-Minded Engineer](/case/tpme/) {#tpme-vonng-com}

This focused bilingual publication needs only OINK's Book shell.

### [PG Internal](/case/pg-internal/) {#pgint-vonng-com}

This finished Chinese translation is deliberately published as a single-language
Book. It has no documentation tree or other language to select.

### [PG 36 Stratagems](/case/pg36g/) {#pg36g-vonng-com}

This 36-chapter bilingual PostgreSQL and Pigsty production engineering book
pairs custom 3D cover art with reproducible labs and multi-axis indexes.

### [Empire of AI](/case/aiempire/) {#aiempire-vonng-com}

This focused bilingual non-fiction book uses OINK's Paper preset, cover hero,
contributor cards, and whole-book print output.

### [PG 18 Internals](/case/int18-pgsql/) {#int18-pgsql-cc}

This trilingual Chinese, English, and Russian technical book demonstrates Book
navigation and Duo View comparison across three scripts.

### [Dalibo Training](/case/dalibo-pgsql/) {#dalibo-pgsql-cc}

This trilingual Chinese, French, and English training portal gathers twelve
open-licensed PostgreSQL course manuals under one shared shell.

### [PGPRO Training](/case/pgpro-pgsql/) {#pgpro-pgsql-cc}

This 441-page trilingual Chinese, English, and Russian course library embeds a
visual curriculum learning-path roadmap directly in the landing hero.

### [Postgres by Example](/case/pgexp-pgsql/) {#pgexp-pgsql-cc}

This 57-lesson bilingual tutorial book pairs syntax-highlighted SQL examples
with downloadable runnable script bundles.

### [PG Feature Books](/case/feat-pgsql/) {#feat-pgsql-cc}

This twelve-volume bilingual book shelf covers PostgreSQL 9.5 through PostgreSQL
19 GA across 125 chapters and 1,214 worked examples, mounting each major release
as its own `type: book` section.

## Blogs, standards, catalogs, and custom sites {#other-sites}

### [VONNG](/case/vonng-com/) {#vonng-com}

This 1,344-page bilingual personal technical blog organizes six long-running
editorial columns with per-column RSS feeds alongside books and project pages.

### [Cloud Exit](/case/cloudexit/) {#cloudexit-org}

This 690-page bilingual open standard, public cost ledger, and playbook uses a
centered editorial Paper hero to anchor six structured content sections.

### [Feng Zhenbiao Archive](/case/fzb/) {#fzb-vonng-com}

This 601-page personal biography, memoir, poetry collection, and Expo
photography archive shows OINK serving humanities and long-term archival
publishing.

### [PostgreSQL ecosystem library](/case/pgsql-cc/) {#pgsql-cc}

This aggregate operations library combines several upstream manuals and partially
translated language trees. They share one search and visual system.

### [pgsty.com](/case/pgsty-com/) {#pgsty-com}

This small bilingual corporate site shows how OINK can primarily serve as a
data-driven landing-page system.

### [Capslock](/case/capslock/) {#caps-vonng-com}

This project has two pages per language. Its custom shell hosts an interactive,
data-driven configuration generator.

### [oink.pgsty.com](/case/oink/) {#oink-pgsty-com}

This full reference site contains public documentation, live component examples,
design contracts, multiple content shells, and regression coverage in one repository.

### [pgext.cloud](/case/pgext-cloud/) {#pgext-cloud}

This PostgreSQL extension catalog uses a queryable dataset as its primary object.
It indexes 2,241 extensions and 576 packaged builds across 16 platforms.

→ [Browse all cases](/case/) · [Get started](/docs/start/) · [From scratch](/docs/start/from-scratch/)
