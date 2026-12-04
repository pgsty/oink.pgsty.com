---
title: FileTree
description:
  Present annotated repository and directory structures with semantic,
  progressively disclosed lists.
weight: 50
---

Show the files and directories a reader needs to visit.

## When to use {#when-to-use}

List the files a reader needs to find. Write the entries by hand so the example works on any machine.

## Quick start {#quick-start}

### Source {#source}

```go-html-template
{{</* filetree label="Repository files" */>}}
  {{</* filetree/folder name="docs" open=true */>}}
    {{</* filetree/file name="README.md" comment="maintained by docs, mode 0644" */>}}
  {{</* /filetree/folder */>}}
{{</* /filetree */>}}
```

### Rendered result {#rendered-result}

```filetree {title="Repository files"}
- docs/
  - README.md   # maintained by docs, mode 0644
```

## Rich examples {#rich-examples}

### Identify a file’s owner {#ownership-and-permissions}

Put ownership or permissions in the optional `comment` string, as in the example above. The entry accepts no separate `owner`, `group` or `mode` parameter. An invocation containing one of these parameters stops the build.

### Choose an icon and color {#semantic-icons-and-colors}

Use `icon="fa-solid fa-book"` or `color="info"` on an entry. Leave a folder’s icon unset to switch between the closed and open glyphs.

## Label the tree {#root-parameters}

The root takes a plain-text `label`. Nest files and folders inside it.

## Set entry attributes {#shared-entry-parameters}

Both entry types require a nonempty `name`. Optional presentation keys are `icon`, `color` and `comment`. Colors are `neutral`, `primary`, `secondary`, `info`, `success`, `warning` and `danger`.

## Open a folder initially {#folder-parameters}

Set the boolean `open=true` on a folder to show its children on first load. Other folders start closed.

## Link a file {#file-parameters}

A file can take a `link` such as `/docs/`. A file without a link displays its name as text.

## Open and close a folder {#presentation-and-interaction}

Click the folder label or focus it and press Enter or Space. If you select a custom icon it stays the same in both states.

## Read the static outputs {#semantics-and-fallback}

The browser uses nested lists and native disclosure controls. Print and RSS show the children expanded. Markdown retains the hierarchy, file links and comment text.

## Content maintained by the author {#deliberate-limits}

Update the example when files move. The shortcode never scans a directory or reads permission bits from the filesystem.

OINK {{< param version >}} · [Source manuscript](https://github.com/pgsty/oink.pgsty.com/blob/{{< param manuscript >}}/content/docs/components/filetree.md)
