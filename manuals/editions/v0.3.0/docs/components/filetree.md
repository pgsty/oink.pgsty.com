---
title: FileTree
description:
  Present repository and directory structures as semantic, progressively
  disclosed lists.
weight: 50
---

Use FileTree to explain the part of a repository or directory layout that
matters to the reader. Folders use native disclosure controls in interactive
HTML; every output retains the complete nested structure.

## When to use {#when-to-use}

List the files a reader needs to find. Write the entries by hand so the example works on any machine.

## Quick start {#quick-start}

### Source {#source}

```go-html-template
{{</* filetree label="Repository structure" */>}}
  {{</* filetree/folder name="content" open=true */>}}
    {{</* filetree/file name="_index.md" */>}}
    {{</* filetree/folder name="docs" open=true */>}}
      {{</* filetree/file name="getting-started.md" */>}}
    {{</* /filetree/folder */>}}
  {{</* /filetree/folder */>}}
  {{</* filetree/file name="hugo.yml" link="/docs/getting-started/" */>}}
{{</* /filetree */>}}
```

### Rendered result {#rendered-result}

<!-- prettier-ignore-start -->

```filetree {title="Repository structure"}
- content/
  - _index.md
  - docs/
    - operations-and-troubleshooting/
      - [a-deliberately-long-runbook-filename-that-wraps-without-horizontal-overflow.md](/docs/)
    - configuration.md
  - blog/   {open=false}
    - release.md
- [hugo.yml](https://github.com/pgsty/oink.pgsty.com/blob/42101d4ca4f10d69762f7b8e4b0ea44ce58c9754/hugo.yml)
```

<!-- prettier-ignore-end -->

The `blog` folder starts closed. Activate its summary with a pointer, Enter, or
Space to reveal the child file; this behavior comes from the native `details`
element rather than a custom script.

## Label the tree {#root-parameters}

The root takes a plain-text `label`. Nest files and folders inside it.

## Folder and file parameters {#folder-and-file-parameters}

<!-- prettier-ignore-start -->

{{< fields label="filetree/folder parameters" >}}
  {{< field name="name" type="string" required=true >}}
  A nonempty visible directory name.
  {{< /field >}}
  {{< field name="open" type="boolean" default=false >}}
  Controls the initial interactive HTML state.
  {{< /field >}}
{{< /fields >}}

{{< fields label="filetree/file parameters" >}}
  {{< field name="name" type="string" required=true >}}
  A nonempty visible file name.
  {{< /field >}}
  {{< field name="link" type="URL" >}}
  A validated internal, relative, HTTP(S), or `mailto:` destination.
  {{< /field >}}
{{< /fields >}}

<!-- prettier-ignore-end -->

A folder can contain folders and files recursively. A file cannot contain
children. Unknown parameters, text between children, or a child outside an
allowed parent stops the build with its source position.

## Semantics and fallback {#semantics-and-fallback}

The structure is a nested `ul`. Interactive folders add native `details` and
`summary`; Oink deliberately does not declare `role="tree"`, because that ARIA
widget would require a complete arrow-key navigation model. Print and RSS expand
all folders. Markdown becomes a nested list with linked file names where
applicable. No JavaScript is loaded.

## Deliberate limits {#deliberate-limits}

FileTree is author-controlled and never reads a local directory during a Hugo
build. This keeps builds safe and reproducible. Version one also has no public
badge or icon parameters for entries; the built-in folder and file glyphs are
presentational theme details, not content APIs.

OINK {{< param version >}} · [Source manuscript](https://github.com/pgsty/oink.pgsty.com/blob/{{< param manuscript >}}/content/docs/components/filetree.md)
