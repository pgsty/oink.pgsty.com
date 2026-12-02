---
title: Releases and downloads
linkTitle: Releases and downloads
description: "Publish a release page with a GitHub release card, a checksummed asset table and install instructions, all built from facts kept in your repository."
weight: 60
search_keywords: [release, download, checksums, sha256, release card, asset table, rolling channel, pinned version]
release_url: https://github.com/pgsty/oink/releases/tag/v0.4.0
aliases:
  - /docs/scenarios/releases/
---

A release page tells readers what shipped and lets them download it safely: a
card linking the GitHub release and its source archives, a table of files with
their checksums, and install instructions for each way of getting the
software. OINK builds all of it from facts kept in your repository (one
`release_url` in the page's front matter, the `sha256sum` output you paste
into the body, and a `data/download/<key>.yaml` record), so the build never
contacts GitHub.

> [!NOTE] The examples on this page are rendered for real
> This page's own front matter sets `release_url` to OINK v0.4.0, so the card,
> asset tables and download block below are live output. The checksums and
> asset filenames are made up, and the download links they produce point at
> files that do not exist. Do not verify anything against these hashes.

## What a release page is made of {#overview}

| What you want | What renders it | Where the facts come from |
| --- | --- | --- |
| A summary card with tag, date, source archives and repository | `release-card` | The page's `release_url` |
| A table of assets with checksums | The `checksums` fence, or `release-assets` | `sha*sum` lines in the page body |
| Install instructions for several channels | `download` | `data/download/<key>.yaml` |
| A chronological index of releases | `layout: releases` | Each page's `release_url`, or its title |

## The page owns the release facts {#release-facts}

One key in the release page's front matter is the whole record — the exact-tag
GitHub release URL:

```yaml {title="content/blog/release/0.4.0.md"}
release_url: https://github.com/pgsty/oink/releases/tag/v0.4.0
```

The owner, the project, and the tag come out of the URL, and the date is the
page's own `date`. A value that is not an exact-tag GitHub release URL warns
and skips the release block — and fails a `--panicOnWarning` build. The 0.5
`release` map (product / version / repo / tag / date / prev / checksums) and
its string shorthand are gone; a page still carrying one gets a warning that
names `release_url`.

Put a parameterless shortcode wherever the summary belongs; the call itself
accepts no facts:

```markdown {title="Source"}
{{</* release-card */>}}
```

{{< release-card >}}

The card carries the four links the URL alone can name — the release, both
source archives, and the repository — all derived locally. Checksum files
belong in the asset table below a note, and comparisons live on GitHub.

## Checksum assets {#assets}

The `checksums` fence is the native form of a checksum table, holding the
verbatim output of a `sha*sum` command:

````markdown {title="Source"}
```checksums
1e2f4c8a9d05b7361f8ac25d0e7b4913a6c8df215047eb9c3a1d6b8250f9e7c4  oink-0.4.0-linux-amd64.tar.gz
7b3d9e0c145a8f26d0b7e93c48156aa2f0d9c7b31e846a5029df1b6c7a3e8250 *oink-0.4.0-darwin-arm64.tar.gz
```
````

```checksums
1e2f4c8a9d05b7361f8ac25d0e7b4913a6c8df215047eb9c3a1d6b8250f9e7c4  oink-0.4.0-linux-amd64.tar.gz
7b3d9e0c145a8f26d0b7e93c48156aa2f0d9c7b31e846a5029df1b6c7a3e8250 *oink-0.4.0-darwin-arm64.tar.gz
```

Only two line shapes are accepted: `<hex><two spaces><filename>` and
`<hex><space>*<filename>`. Blank lines and lines starting with `#` are ignored.
The hash length decides the algorithm (MD5 / SHA-1 / SHA-256 / SHA-512), and one
block holds one algorithm. A malformed line warns and is skipped with its line
number; strict publishing rejects the warning. A filename must be a single path segment. The type, operating system and
architecture badges are inferred from the filename; they are decoration, and
nothing shows when the inference fails.

The base for asset links: with `release_url` front matter on the page it is derived
as `https://github.com/<repo>/releases/download/<tag>/`; a page without release
facts must write `base=` explicitly. Setting both warns and omits the asset list.

````markdown {title="a page with no release front matter"}
```checksums {base="https://repo.pigsty.io/oink/v0.4.0/" algo="sha256"}
1e2f4c8a9d05b7361f8ac25d0e7b4913a6c8df215047eb9c3a1d6b8250f9e7c4  oink-0.4.0-linux-amd64.tar.gz
```
````

`release-assets` is the shortcode form of the same parser and renderer. It adds
one thing the fence lacks, `src=`, so the checksum file itself can be committed
as a page resource or a global asset (`src` and inner content are mutually
exclusive); `group="auto"` groups by platform and architecture:

```markdown {title="Source"}
{{</* release-assets group="auto" */>}}
5a0c7d1e93b4826f0ad35c9e17b6402d8f1c95ae63d70b28c4e19a5f38207db6  oink-0.4.0-1.el9.x86_64.rpm
c93f16a8d052b7e41ac68d3907b25fe0a41d8c7362b95e0187ac4d63f9520ea8  oink-0.4.0-1.el9.aarch64.rpm
{{</* /release-assets */>}}
```

{{< release-assets group="auto" >}}
5a0c7d1e93b4826f0ad35c9e17b6402d8f1c95ae63d70b28c4e19a5f38207db6  oink-0.4.0-1.el9.x86_64.rpm
c93f16a8d052b7e41ac68d3907b25fe0a41d8c7362b95e0187ac4d63f9520ea8  oink-0.4.0-1.el9.aarch64.rpm
{{< /release-assets >}}

In HTML the hash is shown truncated while the full value stays in the accessible
name and in what the copy button copies, and that button comes from a local
runtime loaded on demand. With JavaScript disabled it is still a complete linked
table. Print expands the full hash without controls, and Markdown and RSS emit a
pipe table of full hashes.

## Download block {#download-shortcode}

Install instructions belong to the product rather than to one release: the
install script, the source archive and the package repository stay the same
from version to version. Keep them in one data record and render it with
`download`, whose only parameter is the record's key, the file name under
`data/download/` without `.yaml`:

```markdown {title="Source"}
{{</* download "prd5" */>}}
```

{{< download "prd5" >}}

The block opens with a row of links to each channel, followed by one section
per channel. Code steps use the enhanced code block and its copy button, and a
channel with checksums renders the same asset table as above. Print shows the
same content expanded, the Markdown output keeps the titles, code fences and
full hashes, and RSS leaves the block out. A landing page's `download` section
reads the same record, so the home page and the docs never disagree about the
current version; see [Home and landing pages](/docs/customize/home/).

## How this relates to blog release notes {#release-notes}

The two have different jobs:

- A release note in the blog (this site keeps them in `content/blog/release/`) explains what changed, how to upgrade, and what breaks. Its front matter carries `release_url`, and a `release-card` can sit at the top. For writing instructions, see [Blog posts](/docs/write/blog/).
- Download data identifies the channel, command, and hash. It is separate from the version number. An upgrade changes one place.

For a release, follow this order: update `version` in `data/download/<key>.yaml` → write a
new `content/blog/release/<version>.md` with its `release_url` → set
`published` to `true` after the tag and assets are in place.

## The release index page {#release-index}

A section can switch to the release index layout. It lists every regular page
in the section, newest first by page date. Within one day, the tag's version
breaks ties. It uses SemVer precedence with a deterministic fallback for
non-SemVer tags:

```yaml {title="content/blog/release/_index.md"}
---
title: Releases
layout: releases
---
```

If `release_url` parses, the entry shows `project tag`, such as `oink v0.4.0`,
above the page description. A page without that URL keeps its own title. A
plain note between releases is therefore an ordinary entry and causes no warning. The 0.5
`release_products` filter and `release_group_by_product` grouping are gone;
Using either warns.

This site's [Releases](/blog/release/) currently uses the ordinary blog list.
Switch to `layout: releases` when a strict chronology is wanted.

## Download channel data {#download-data}

How to install belongs to the product rather than to one release, so it lives in
`data/download/<key>.yaml`. This site's real record is
`data/download/prd5.yaml`:

```yaml {title="data/download/prd5.yaml"}
version: 0.4.0
repo: pgsty/oink
published: true
channels:
  - id: script
    kind: rolling
    title: Install script
    title_zh: 安装脚本
    icon: fa-solid fa-bolt
    note: The rolling channel deliberately contains no version interpolation.
    note_zh: 滚动渠道刻意不插入版本号。
    steps:
      - title: Install
        title_zh: 安装
        code: curl -fsSL https://repo.example.org/oink/install | bash
        lang: bash
  - id: source
    kind: pinned
    title: Source archive
    title_zh: 源码归档
    icon: fa-solid fa-code-branch
    url: https://github.com/pgsty/oink/archive/refs/tags/${tag}.tar.gz
    steps:
      - title: Clone the tag
        title_zh: 克隆标签
        code: git clone --branch ${tag} https://github.com/pgsty/oink.git
        lang: bash
  - id: assets
    kind: pinned
    title: Release assets
    title_zh: 发布资产
    icon: fa-solid fa-box-open
    checksums: |
      aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa  oink-0.4.0.tar.gz
```

The record has exactly five top-level fields — `version`, `repo`, `tag`,
`published`, `channels`. An extra key warns and skips the record; strict
publishing rejects the warning. `version` may be omitted here and supplied by
the site's `params.version` instead.

| Field | Type | Default | Description |
| --- | --- | --- | --- |
| `version` | string | site `params.version` | Missing in both places warns and skips the block |
| `repo` | `owner/name` | — | Required once a pinned channel has a link or assets |
| `tag` | string | `v{version}` | URL-safe characters only |
| `published` | boolean | `true` | `false` means the immutable release does not exist yet |
| `channels` | array | — | Must be non-empty |
{.fields meta="type default"}

Each channel:

| Field | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | `^[a-z][a-z0-9-]*$` | — | Unique within the record; used as the anchor |
| `kind` | `rolling` \| `pinned` | — | Decides whether release facts may be interpolated |
| `title` | localized string | — | Must resolve to a non-empty value |
| `note` | localized string | — | One line of explanation under the channel |
| `icon` | Font Awesome class pair | — | For example `fa-solid fa-bolt` |
| `url` | http(s) or a site path | — | Interpolatable on `pinned` only |
| `steps[]` | `title` / `code` / `lang` | `lang: text` | Code steps go through OINK's enhanced code renderer |
| `checksums` | `sha*sum` text | — | `pinned` only; mutually exclusive with `checksums_src` |
| `checksums_src` | asset path | — | Reads the checksum file as a Hugo asset |
{.fields meta="type default"}

Two rules:

- Localization resolves by suffix: `<field>_<exact language>` → `<field>_<base language>` → `<field>`. A Chinese site resolves `title_zh_cn`, then `title_zh`, then `title`. camelCase aliases are not accepted.
- Only a pinned channel's `url` and `steps[].code` interpolate `${version}` and `${tag}`. A rolling channel refuses interpolation, so a stable install command is never bound to one version. Titles and notes never interpolate.

## Verify {#verify}

1. The build is warning-free: `hugo --printPathWarnings`. Review warnings about malformed checksum lines, mixed algorithms, a missing `base`, or an unknown channel field. Check which rows or records appear.
2. On the page: the card's tag and date match the repository, and every asset row opens a real download URL.
3. Check the hashes against the actual artifacts by hand: the component only lays them out and verifies nothing.
4. Confirm the hashes are complete in non-HTML output:

```bash
curl -s http://localhost:1313/docs/write/releases/index.md | grep -c '^| '
```

5. Rehearse with `published: false` first and switch to `true` only once the tag and assets really exist; test each language and a subpath deployment.

## Related {#related}

- [Blog posts](/docs/write/blog/) — where release notes live and how they are ordered
- [Code Blocks](/docs/components/code/) — code rendering and copying inside download steps
- [Home and landing pages](/docs/customize/home/) — the landing `download` section
- [Configuration](/docs/customize/config/) — `params.version` and the related site parameters
- [Upgrade](/docs/admin/upgrade/) — how a site keeps up with new OINK versions

OINK {{< param version >}} · [Source manuscript](https://github.com/pgsty/oink.pgsty.com/blob/{{< param manuscript >}}/content/docs/write/releases.md)
