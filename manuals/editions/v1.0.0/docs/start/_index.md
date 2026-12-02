---
title: Get started
linkTitle: Get started
description: "Start from the official OINK Starter. Verify the local site, then customize content, language, brand, integrations, and deployment in that order."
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

The recommended path for a new site starts from
[`pgsty/oink-starter`](https://github.com/pgsty/oink-starter), not from a copy
of this documentation and regression repository. The Starter is a public
GitHub template: it pins OINK {{% param version %}}, builds as-is, and contains
only neutral project content and deployment workflows.

> [!IMPORTANT] Two version numbers have different jobs
> OINK's declared compatibility floor is Hugo Extended
> {{% param hugoMinVersion %}}. The current Starter and its CI use Hugo Extended
> 0.165.0 and Go 1.27. Use that pinned Starter toolchain for the path below; use
> the lower floor only when maintaining an existing site that deliberately
> supports it.

## Choose a path {#choose}

| You have | Take this path | You end up with |
| --- | --- | --- |
| Nothing yet | [OINK Starter](/docs/start/starter/) | A small Docs, Blog and Book site in English, Chinese and French, with GitHub Pages and Cloudflare Pages workflows |
| A Hugo site with its own content | [From scratch](/docs/start/from-scratch/) | Your existing content rendered by OINK, after adding the module and three Goldmark settings |
| A Docsy site or an older OINK site | [Upgrade](/docs/admin/upgrade/) | The same content, with supported syntax migrated and your overrides reviewed |

## Five-minute baseline {#baseline}

1. ### Install the tools {#tools}

   Install Git, Go 1.27 or newer, and Hugo Extended 0.165.0 or newer. The Hugo
   output must contain `extended`:

   ```console
   $ go version
   go version go1.27.0 darwin/arm64
   $ hugo version
   hugo v0.165.0+extended+withdeploy darwin/arm64
   ```

   On macOS, `brew install git go hugo` supplies them. On Linux and Windows,
   use the official [Hugo installation guide](https://gohugo.io/installation/)
   and [Go downloads](https://go.dev/dl/); choose Hugo **Extended**.

1. ### Create or clone the site {#clone}

   If you intend to keep the repository, open the Starter and select
   **Use this template**. Then clone the repository that GitHub creates.
   To evaluate the original without changes, use these commands:

   ```bash
   git clone https://github.com/pgsty/oink-starter.git my-docs
   cd my-docs
   git checkout --detach 137843b25bacd76ddd1f7ce71330bf2e3155b954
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

Before the first push, run the same warning-strict production build the Starter
workflows use:

```bash
hugo --cleanDestinationDir --gc --minify --environment production \
  --printPathWarnings --panicOnWarning
```

Success means the command ends with `Total in …`, prints no warning or error,
and `public/` contains the language roots and representative Docs, Blog, and
Book routes. It does not yet prove deployment: a local build, a commit, a push,
a green workflow, and correct public rendering are separate gates.

## Next {#next}

Start with the [complete Starter tutorial](/docs/start/starter/). If the
template has more structure than your project needs, use the
[repository tour](/docs/start/anatomy/) to remove it safely. Use
[From scratch](/docs/start/from-scratch/) only when adding OINK to an existing
site or when you explicitly want to assemble every file yourself.

OINK {{< param version >}} · [Source manuscript](https://github.com/pgsty/oink.pgsty.com/blob/{{< param manuscript >}}/content/docs/start/_index.md)
