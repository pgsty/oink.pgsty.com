---
title: Get started
linkTitle: Get started
description: Start from the official OINK Starter. Verify the local site, then customize content, language, brand, integrations, and deployment in that order.
weight: 20
icon: fa-solid fa-rocket
no_list: true
search_keywords:
  [
    get started,
    quick start,
    OINK Starter,
    template,
    install,
    Hugo,
    preview,
    deploy,
  ]
aliases:
  - /docs/tutorial/
  - /docs/tutorial/prerequisites/
  - /docs/tutorial/project-site/
---

For a new site, start from
[`pgsty/oink-starter`](https://github.com/pgsty/oink-starter), a public GitHub
template that pins a published OINK release, builds out of the box, and
includes neutral project content and deployment workflows without this repository's
regression test harness.

> [!NOTE] Requirements
> OINK sites build with Git, Go 1.27.3 or newer, and Hugo Extended {{% param hugoMinVersion %}} or newer (using Hugo's built-in Sass compiler — no Node.js, npm, or external Sass installation required).
> Keep Hugo’s LibSass deprecation warning visible and review other diagnostics. If an older Starter snapshot pins a different Hugo version, update its workflow pin.

## Choose a path {#choose}

| You have | Take this path | You end up with |
| --- | --- | --- |
| Nothing yet | [OINK Starter](/docs/start/starter/) | A small Docs, Blog and Book site in English, Chinese and French, with GitHub Pages and Cloudflare Pages workflows |
| A Hugo site with its own content | [From scratch](/docs/start/from-scratch/) | Your existing content rendered by OINK, after adding the module and three Goldmark settings |
| A Docsy site or an older OINK site | [Upgrade](/docs/admin/upgrade/) | The same content, with supported syntax migrated and your overrides reviewed |

## Five-minute baseline {#baseline}

1. ### Install the tools {#tools}

   Install Git, Go 1.27.3 or newer, and Hugo Extended 0.168.0 or newer. The Hugo
   output must contain `extended`:

   ```console
   $ go version
   go version go1.27.3 darwin/arm64
   $ hugo version
   hugo v0.168.0+extended+withdeploy darwin/arm64
   ```

   On macOS, `brew install git go hugo` supplies them. On Linux and Windows,
   use the official [Hugo installation guide](https://gohugo.io/installation/)
   and [Go downloads](https://go.dev/dl/). Choose Hugo **Extended**.

1. ### Create or clone the site {#clone}

   If you intend to keep the repository, open the Starter and select
   **Use this template**. Then clone the repository that GitHub creates.
   To evaluate the original without changes, use these commands:

   ```bash
   git clone https://github.com/pgsty/oink-starter.git my-docs
   cd my-docs
   git checkout --detach 5b389e8cb1f22e9fe4117b4430bf754851f9574e
   hugo server
   ```

1. ### Open the baseline {#open}

   Open <http://localhost:1313/>. The default Starter also publishes Chinese at
   `/zh/` and French at `/fr/`. Confirm that Docs, Blog, Book, search, language
   switching, and light/dark mode all work before editing anything.

1. ### Make one visible change {#first-change}

   Change the title and canonical URL at the top of `hugo.yaml`, then edit one
   sentence in `data/home/en.yaml`. Reload the browser. If both changes appear, configuration, content, and the
   pinned theme are connected correctly.
{.steps}

## Make it yours {#learning-path}

Change one layer at a time and preview after each, so that when something
breaks you know which change did it.

- [Use OINK Starter](/docs/start/starter/) — The full walkthrough: languages, identity, home page, content, navigation, brand, integrations and deployment, in that order.
- [Starter repository tour](/docs/start/anatomy/) — Which file controls which part of the site, and what you can delete.
- [Writing pages](/docs/write/pages/) — Front matter, headings, links, images and drafts.
- [Components](/docs/components/) — Callouts, tabs, diagrams and the rest, once your content tree has settled.
- [Brand and appearance](/docs/customize/brand/) — Logo, accent color, fonts, page width and your own CSS.
- [Deploy](/docs/admin/deploy/) — The supplied GitHub Pages or Cloudflare Pages workflow, and how to check the live site.
{.cards}

## Publication gate {#publication-gate}

Before your first push, run the same production build command used by the
Starter workflows:

```bash
hugo --cleanDestinationDir --gc --minify --environment production \
  --printPathWarnings
```

Confirm that the build exits cleanly with `Total in …` and that `public/`
contains the language roots along with representative Docs, Blog, and Book
routes. After pushing, check the CI workflow and the live URL as well.

## Next {#next}

Start with the [complete Starter tutorial](/docs/start/starter/). If the
template has more structure than your project needs, use the
[repository tour](/docs/start/anatomy/) to remove it safely. Use
[From scratch](/docs/start/from-scratch/) only when adding OINK to an existing
site or when you explicitly want to assemble every file yourself.

OINK {{< param version >}} · [Source manuscript](https://github.com/pgsty/oink.pgsty.com/blob/{{< param manuscript >}}/content/docs/start/_index.md)
