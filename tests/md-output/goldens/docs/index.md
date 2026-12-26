# OINK Documentation

> Build a technical content site. Use shared navigation, multilingual support, and search for documentation, blogs, books, and API references.

---

LLMS index: [llms.txt](/llms.txt)

---

OINK is a Hugo theme for technical documentation: product manuals, project
sites, books and API references, in one language or many. You write plain
Markdown, run `hugo`, and get a static site with a navigation tree, local
full-text search, light and dark modes, and a print view. The theme ships every
script, font and stylesheet it uses, so the build needs no Node.js, npm or CDN.

This **OINK 1.9** manual uses [v1.9.2](/release/1.9.2/) as its release-candidate baseline.
The published module pin remains v1.9.1 until the v1.9.2 tag resolves. Before
upgrading, check [the Hugo 0.173 compatibility steps](/docs/admin/upgrade/#after-1-9-2).
Sites pinned to 1.8 can use the [archived manual](/v1.8/docs/).

## Where to start {#five-entries}

- [Get started](/docs/start/) — Clone the docs locally, try the AI agent prompt, or add OINK to a project.
- [Components](/docs/components/) — Callouts, tabs, diagrams, cards and more, each with its source beside the result.
- [OINK Hands-On](/book/) — Build a site from one prompt, then learn every layer of it in ten hands-on chapters.
- [Case studies](/case/) — How production sites solved navigation, migration and landing-page design.
{.cards}

## Find it by task {#where-to-go}

| I want to…                                   | Read                                           |
| -------------------------------------------- | ---------------------------------------------- |
| Decide whether OINK fits my project          | [What is OINK](/docs/about/)                   |
| Write a documentation page                   | [Writing pages](/docs/write/pages/)            |
| Turn a folder tree into the sidebar          | [Organizing content](/docs/write/organize/)    |
| Look up a component's syntax                 | [Components](/docs/components/)                |
| Publish a blog, a book or an image album     | [Blog posts](/docs/write/blog/) · [Books](/docs/write/book/) · [Expo albums](/docs/write/expo/) |
| Change the name, logo, colors and fonts      | [Brand and appearance](/docs/customize/brand/) |
| Look up a configuration key and its default  | [Configuration](/docs/customize/config/)       |
| Publish in two or more languages             | [Languages](/docs/customize/i18n/)             |
| Publish several editions of a manual        | [Versions](/docs/customize/versions/)          |
| Deploy to GitHub Pages, Cloudflare or my own server | [Deploy](/docs/admin/deploy/)           |
| Upgrade OINK or migrate from Docsy           | [Upgrade](/docs/admin/upgrade/)                |
| Fix a build error or a missing feature       | [Troubleshooting](/docs/admin/troubleshooting/) |

**Design**, at the bottom of the sidebar, documents how OINK itself
is built and maintained. You do not need it to build a site.

---

Section pages:

- [What is OINK](/docs/about/): Decide whether OINK fits your project, what you get with it, how it differs from Docsy and MDX-based tools, and where it falls short.
- [Get started](/docs/start/): Clone the OINK docs site to run a full site locally in two minutes, then build your own personal or project site with an AI agent, from scratch, or inside a project's docs/ folder.
- [Authoring](/docs/write/): Write documentation pages, blog posts, books, image albums, release pages and API references, and arrange them into a sidebar.
- [Components](/docs/components/): Pick the component that fits what you are writing and look up its shortest syntax, its form and whether it loads a script.
- [Customization](/docs/customize/): Configure the site brand, navigation, layout, search, languages, versions, audience spaces, print output, and agent output.
- [Operations](/docs/admin/): Take a finished site from your machine to a live address and keep it running there.
- [Design and development](/docs/design/): Find OINK architecture and component contracts, accepted design decisions, research notes, and proposals.
- [OINK CLI](/docs/cli/): Learn what the optional OINK command-line tool does and how to build its unreleased local candidate.
