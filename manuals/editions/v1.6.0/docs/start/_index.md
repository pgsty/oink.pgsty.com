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
    agent skill,
    AI agent,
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
> OINK sites build with Git, Go 1.27.4 or newer, and Hugo {{% param hugoMinVersion %}} or newer, in any edition. The theme's stylesheet is plain CSS, so a build needs no Sass compiler, Node.js, or npm. A site pinned to OINK 1.5.1 or older needs Hugo's Extended edition, which ended with Hugo 0.169.

## Build with an AI agent {#agent-skill}

OINK publishes an agent skill, **Oink 建站** (`oink-site`): one Markdown file
that teaches a coding agent to build, migrate and polish an OINK site, carrying
the review standards of OINK's own sites and lessons from the
[case library](/case/). It sends the agent to this documentation for syntax and
has it check its work in a browser.

- English: [https://oink.pgsty.com/skill.md](https://oink.pgsty.com/skill.md)
- 简体中文: [https://oink.pgsty.com/skill.zh.md](https://oink.pgsty.com/skill.zh.md)

Install it as a skill, then start a new agent session:

```bash {tab="Claude Code"}
mkdir -p ~/.claude/skills/oink-site
curl -fsSL https://oink.pgsty.com/skill.md -o ~/.claude/skills/oink-site/SKILL.md
```

```bash {tab="Codex"}
mkdir -p ~/.codex/skills/oink-site
curl -fsSL https://oink.pgsty.com/skill.md -o ~/.codex/skills/oink-site/SKILL.md
```

Then describe the site you want, for example "Use the oink-site skill to build
a bilingual documentation site for this project." An agent without a skills
directory can read the file straight from its URL. Download it again to
update; the file names the OINK release it was written for.

## Next {#next}

Start with the [complete Starter tutorial](/docs/start/starter/). If the
template has more structure than your project needs, use the
[repository tour](/docs/start/anatomy/) to remove it safely. Use
[From scratch](/docs/start/from-scratch/) only when adding OINK to an existing
site or when you explicitly want to assemble every file yourself.

## Choose a path {#choose}

| You have | Take this path | You end up with |
| --- | --- | --- |
| Nothing yet | [OINK Starter](/docs/start/starter/) | A small Docs, Blog and Book site in English, Chinese and French, with GitHub Pages and Cloudflare Pages workflows |
| A Hugo site with its own content | [From scratch](/docs/start/from-scratch/) | Your existing content rendered by OINK, after adding the module and three Goldmark settings |
| A Docsy site or an older OINK site | [Upgrade](/docs/admin/upgrade/) | The same content, with supported syntax migrated and your overrides reviewed |

## Five-minute baseline {#baseline}

1. ### Install the tools {#tools}

   Install Git, Go 1.27.4 or newer, and Hugo 0.169.0 or newer. Any edition
   builds the current theme. While a site is pinned to OINK 1.5.1 or older, the
   Hugo output must contain `extended`:

   ```console
   $ go version
   go version go1.27.4 darwin/arm64
   $ hugo version
   hugo v0.169.0+extended+withdeploy darwin/arm64
   ```

   On macOS, `brew install git go hugo` supplies them. On Linux and Windows,
   use the official [Hugo installation guide](https://gohugo.io/installation/)
   and [Go downloads](https://go.dev/dl/). For a site pinned to OINK 1.5.1 or
   older, choose Hugo **Extended**.

1. ### Create or clone the site {#clone}

   If you intend to keep the repository, open the Starter and select
   **Use this template**. Then clone the repository that GitHub creates.
   To evaluate the original without changes, use these commands:

   ```bash
   git clone https://github.com/pgsty/oink-starter.git my-docs
   cd my-docs
   git checkout --detach 6662307ed544eefcfe7bd80a15bffbf3daedc147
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

## Before you publish {#publication-gate}

Run the same production build the Starter's workflows run:

```bash
hugo --cleanDestinationDir --gc --minify --environment production \
  --printPathWarnings
```

It ends with a `Total in …` line, and `public/` holds one folder per language
plus your Docs, Blog and Book pages. Read the warnings before you push. OINK
reports a mistyped setting or an incomplete integration as a warning and keeps
building with a safe default, so a warning usually means a feature you expect
is switched off. After you push, check that the workflow passed and open the
live URL.

OINK {{< param version >}} · [Source manuscript](https://github.com/pgsty/oink.pgsty.com/blob/{{< param manuscript >}}/content/docs/start/_index.md)
