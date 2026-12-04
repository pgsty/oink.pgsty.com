---
title: Repository links and page info
linkTitle: Repository links
description: "Connect \"edit this page\", \"open an issue\", and \"view history\" to your repository. Show last-modified information, contributors, and feedback at the page end."
weight: 120
search_keywords:
  [
    repository links,
    edit this page,
    open an issue,
    last modified,
    contributors,
    feedback,
    github_repo,
    github_subdir,
    github_url,
    lastmod,
    enableGitInfo,
  ]
# so this page really renders the feedback widget (the docs cascade defaults it to false)
feedback: true
aliases:
  - /docs/configure/repository/
---

A reader who spots a mistake should be one click away from fixing it, and a
reader who lands on a page should be able to tell how current it is. Point
OINK at the GitHub repository that holds your content, and the page action
menu at the right of the breadcrumb row gains Edit this page, View edit
history and issue links, while the end of each page shows when it last changed
and in which commit.

## Configure links with four keys {#link-configuration}

```yaml {title="hugo.yml"}
params:
  github_repo: https://github.com/pgsty/oink.pgsty.com # the documentation source repository
  github_project_repo: https://github.com/pgsty/oink # the product repository (optional)
  github_branch: main # defaults to main
  github_subdir: '' # path from the repository root to the Hugo site root
```

With these settings, this page's action menu points to:

| Menu entry | Target |
| --- | --- |
| Edit this page | `…/edit/main/content/docs/customize/repository.md` |
| View edit history | `…/commits/main/content/docs/customize/repository.md` |
| Create child page | `…/new/main/content/docs/customize?filename=change-me.md&value=<template>` |
| Create docs issue | `…/issues/new?title=Repository links and page info` |
| Create project issue | `https://github.com/pgsty/oink/issues/new` |

- `github_repo` is the repository that holds your content, not the theme's; pointing it elsewhere sends readers' fixes to the wrong place. Without it, the first four entries above are unavailable.
- `github_project_repo` is optional: a second repository where readers report bugs in the product rather than in the documentation. It alone controls Create project issue, and it is also where the navbar's GitHub button points. Leave it out if your readers would not know which repository to choose.
- `github_branch` (default `main`) is the branch your content is edited on, not a deployment or Pages branch.
- `github_subdir` is the path from the repository root to the Hugo site. Leave it empty when the site is at the root; set it to `website` when the repository holds code with the site in `website/`.

Each key can be set for the site, for one language, in a section cascade, or
in a page's front matter, so one site can draw content from several
repositories. The full definitions are in
[Configuration](/docs/customize/config/).

## Content from another repository {#imported-content}

When a section is copied or mounted from an upstream repository, its edit and
history links should lead to that repository. Override the repository keys in
the section's cascade, and use `path_base_for_github_subdir` to strip or
replace the prefix of each page's source path before it is appended to
`github_subdir`. For files copied into the site, that path is relative to the
site root:

```yaml {title="content/reference/_index.md"}
---
title: Upstream reference
cascade:
  github_repo: https://github.com/OWNER/UPSTREAM
  github_project_repo: https://github.com/OWNER/UPSTREAM
  github_subdir: docs
  path_base_for_github_subdir: content/reference
---
```

`content/reference/api/client.md` then maps to `docs/api/client.md` upstream.

For a directory mounted from outside the site, match its absolute source path,
not the mount target inside Hugo. Paths are compared with `/` separators on
every platform, Windows included, and keep their filename case:

```yaml {title="External source at /srv/upstream/docs/"}
path_base_for_github_subdir: '^/srv/upstream/docs/'
```

With `github_subdir: docs`, `/srv/upstream/docs/api/client.md` maps to
`docs/api/client.md`. The result must be a non-empty path inside the
repository. When an external file matches no mapping, or the result is
absolute, starts with a drive letter, is `.` or climbs out with `..`, the page
gets no Edit, View edit history or Create child page entry; its issue links
still follow their own repository settings.

`path_base_for_github_subdir` is a regular expression. When upstream files have
different names from the local ones, give a `from` / `to` pair instead; this
maps each section's `_index.md` to the upstream `README.md`:

```yaml {title="content/reference/_index.md"}
path_base_for_github_subdir:
  from: content/reference/(.*?)/_index.md
  to: $1/README.md
```

OINK keeps `.md` and `.zh.md` side by side in one directory, so both languages
share a path prefix and the expression needs no language directory. After
changing it, click Edit this page on a leaf page and on a section index, in
every language: an expression that strips too much produces URLs that look
right and return 404.

## Turning individual entries off {#disable-actions}

Every menu entry carries a stable action ID:

| Menu entry | Action ID |
| --- | --- |
| Copy as Markdown | `copy_markdown` |
| View Markdown source | `view_markdown` |
| Open in ChatGPT / Claude | `open_chatgpt` / `open_claude` |
| View history | `view_history` |
| Edit this page | `edit_page` |
| Create child page | `create_child_page` |
| Open a documentation issue | `create_issue` |
| Open a project issue | `create_project_issue` |
| Print the whole section | `print_section` |

If a host does not support an action, hide it with CSS:

```scss {title="assets/scss/_styles_project.scss"}
.td-page-actions__item[data-td-action='create_child_page'] {
  display: none;
}
```

The command palette uses the same IDs. Hiding a menu entry does not remove it
from the palette. If the entire site cannot use a target, omit its configuration
key. CSS can hide a link but cannot correct its target.

The whole menu can also be turned off per page with `page_context_menu: false`
in front matter — see [Page parameters](/docs/write/frontmatter/).

The "create child page" action prefills content from the theme's
`assets/stubs/new-page-template.md`. To supply a site template, put your own
file at `assets/stubs/new-page-template.md`.

## Last modified {#lastmod}

This line's data comes from git, not from a file's mtime. Turn on Hugo's git
support:

```yaml {title="hugo.yml"}
enableGitInfo: true
params:
  github_repo: https://github.com/pgsty/oink.pgsty.com
  ui:
    lastmod_commit: subject # subject | hash | none
```

The page end then reads "Last modified August 17, 2026 · <commit subject>
(a1b2c3d)", with the commit part linking to `…/commit/<hash>`. The three values
of `lastmod_commit`:

| Value | What is shown |
| --- | --- |
| `subject` (default) | The commit subject plus the abbreviated hash |
| `hash` | `commit a1b2c3d` |
| `none` | The date only, with no commit link |

Any other value warns and uses `subject` during ordinary preview; a strict
publishing build fails on `invalid params.ui.lastmod_commit`.

Two things to watch:

- CI needs enough git history. A shallow clone (`fetch-depth: 1`) cannot reach a file's last commit, and the date goes missing or wrong. Set `fetch-depth: 0` in GitHub Actions.
- An uncommitted file has no git time. Previewing a newly written page locally, this line is simply absent.

Where git history is unavailable, do not substitute the build time for "last
modified": build time is not when the content changed.

This line belongs to the **annotation** component, which is on by default and
sits after feedback and before the pager. Turn it off for a page with
`annotation: false`.

The line is not all the annotation block renders. The same block also carries
two kinds of provenance, both driven by page front matter and needing no
template override:

- **Upstream attribution**: a page derived from elsewhere writes `upstream_link` plus the four required keys `upstream_name`, `upstream_copyright`, `upstream_license` and `upstream_notice`, and the page end gains an attribution line naming the work, the copyright holder, the licence and a link to the full notice. Adding `upstream_modified: true` appends a "modified downstream" line.
- **Translation notice**: `params.ui.translation_notice` holds the language code of the authoritative version, and a translated page then shows a line pointing back at the original; a page authored natively in this language opts out with `translation_notice: false`.

Both families are defined in full in
[Page parameters](/docs/write/frontmatter/#upstream).

Where customization really is needed, three override points cover one layer
each:

| Partial to override | What it changes |
| --- | --- |
| `layouts/_partials/annotation-items.html` | Add, remove or reorder the lines, keeping the theme's markup, icons, print rules and accessible label |
| `layouts/_partials/page-meta-lastmod.html` | Replace the markup those lines render as |
| `layouts/_partials/page-annotation.html` | Replace the block's outer container |

## What the page end is made of {#page-end}

Every reading layout ends a page with the same five blocks, always in this
order:

| Order | Component | Theme default | Page switch |
| --- | --- | --- | --- |
| 1 | Share | Off (`params.ui.share` is empty) | `share: false`, or the page's own list |
| 2 | Feedback | Off | `feedback: true` / `false` |
| 3 | Annotation | On | `annotation: false` |
| 4 | Pager | On for docs / book / blog | `pager: false` |
| 5 | Comments | On when fully configured | `comments: false` |

The order follows what a reader does after the last paragraph: pass the page
on, say whether it helped, check where it came from, move to the next page,
join the discussion. Share comes first because a reader who wants to pass a
page on has decided that before being asked whether it helped. The share bar is
configured in [Writing a blog](/docs/write/blog/#share), the pager in
[Navigation and menus](/docs/customize/navigation/#pager), and comments in
[Comments](/docs/admin/comments/).

## The feedback widget {#feedback}

The feedback widget asks "Was this page helpful?" with Yes and No buttons, and
after No offers four optional reasons, so you learn which pages fail readers
without running a survey. It is off by default:

```yaml {title="hugo.yml"}
params:
  ui:
    feedback:
      enable: true
      reasons: true # whether to ask for a reason after "no"
```

A blog usually keeps just comments, so you may prefer to turn the widget on for
the documentation section only, with a cascade:

```yaml {title="content/docs/_index.md"}
---
title: Docs
cascade:
  feedback: true
---
```

- One click completes it: there is no text box, no submit button and no sign-in.
- The browser keeps the choice in `localStorage` per page and language, so a returning reader sees it and can change it.
- When the site has Google Analytics (`gtag`), the widget sends a `docs_feedback` event with `result` (`solved` / `not_solved`), `page_path` and `language`. Choosing a reason sends a second event that adds `reason` and `refinement: true`, so it is not counted twice. Without analytics the widget still works and reports nothing; it needs no backend.
- When the page has comments, an "Add details in the comments" link appears under the answer. The widget never writes a comment on the reader's behalf.

This page turns the widget on in its front matter, so you can try it at the end
of the page.

## The contributor wall {#contributors}

The `contributors` shortcode renders a wall of GitHub avatars from a file under
the site's `data/` directory, and **never contacts GitHub at build time**:

```yaml {title="data/contributors.yaml"}
items:
  - github: Vonng
    name: Ruohang Feng
    role: Theme author
  - github: pgsty
    name: Pigsty
    role: Project organization
  - github: gohugoio
    role: Static site generator
    avatar: /icons/logo.svg
```

```markdown {title="Source"}
{{</* contributors */>}}
```

The fields: `github` is required and validated as a GitHub username; a
duplicate warns and skips the repeated entry, and strict publishing rejects
the warning. `name` defaults to `github`; `role` is optional;
`url` defaults to `https://github.com/<github>`; `avatar` is optional, and
without it an initial placeholder block is rendered with no network request at
all, while a value must be `http(s)://` or a site-root-relative path.

Several lists mean several data files, selected with `data=`:

```markdown {title="Source"}
{{</* contributors data="maintainers" */>}}
```

In Markdown and RSS output the wall degrades to a list of
`- [@handle](url) — role`.

> [!NOTE] This site has no `data/contributors.yaml`
> The example above therefore does not render on this page. Drop a data file
> into `data/` to see it.

## Verify {#verify}

Run from your site's root. Replace the example `PAGE` with an actual generated
page whose source belongs to the configured repository:

```bash
hugo --printPathWarnings
PAGE=public/docs/getting-started/index.html
test -f "$PAGE" && grep -o '<a[^>]*data-td-action[^>]*>' "$PAGE"
```

- Open that page's title action menu. “Edit this page” should point at `github.com/<your repository>/edit/<branch>/<source path>`, matching the actual source path segment for segment. In the command output, inspect the anchor with `data-td-action="edit_page"`.
- Repeat from a section index (`_index.md`): it also needs the correct source path.
- Check the “last modified” line at the page end; its absence on a locally created, not-yet-committed page is expected.

## Related {#related}

- [Page parameters](/docs/write/frontmatter/) — `annotation` / `feedback` / `pager` / `page_context_menu` and the other page switches
- [Configuration](/docs/customize/config/) — full definitions of `github_*`, `ui.lastmod_commit` and `ui.feedback`
- [Comments](/docs/admin/comments/) — the last block at the page end
- [Analytics and SEO](/docs/admin/analytics/) — where feedback events are sent
- [AI-agent support](/docs/customize/agents/) — the Markdown and assistant entries in the action menu

OINK {{< param version >}} · [Source manuscript](https://github.com/pgsty/oink.pgsty.com/blob/{{< param manuscript >}}/content/docs/customize/repository.md)
