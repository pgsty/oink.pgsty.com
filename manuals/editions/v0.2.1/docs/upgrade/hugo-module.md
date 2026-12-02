---
title: Upgrade the Oink Hugo Module
linkTitle: Hugo module
aliases: [/docs/update/hugo-module/, /docs/updating/updating-hugo-module/]
weight: 10
icon: fa-solid fa-cube
description: Upgrade a site that imports Oink as a pinned Hugo Module.
---

## Pin a version {#pin-a-version}

Production sites should import a release tag or immutable commit, never an
unversioned branch. From the site root, update Oink to a specific ref:

```sh
hugo mod get github.com/pgsty/oink@v0.2.1
hugo mod tidy
```

Check the pinned revision with `hugo mod graph`.

## Test a local checkout {#test-a-local-checkout}

To test the current OINK checkout without changing the committed module path,
use an ignored Go workspace with the local theme checkout:

```sh
go work init .
go work edit -replace=github.com/pgsty/oink=/absolute/path/to/oink
export HUGO_MODULE_WORKSPACE=go.work
hugo --gc --minify
```

Keep `go.work` out of version control rather than committing a
developer-specific absolute path.

## Verify the resolved module {#verify-the-resolved-module}

Inspect Hugo's dependency graph:

```sh
hugo mod graph
```

Confirm that the theme resolves to the intended tag, commit, or local
replacement. No `hugo mod npm pack` or `npm install` step is required for OINK:
browser dependencies already ship with the theme.

Continue with [Review theme overrides](/docs/upgrade/#update-overrides).

OINK {{< param version >}} · [Source manuscript](https://github.com/pgsty/oink.pgsty.com/blob/{{< param manuscript >}}/content/docs/upgrade/hugo-module.md)
