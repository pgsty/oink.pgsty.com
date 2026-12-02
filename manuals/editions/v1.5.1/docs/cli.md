---
title: OINK CLI
linkTitle: CLI
description: "Learn what the optional OINK command-line tool does and how to build its unreleased local candidate."
weight: 80
type: docs
icon: fa-solid fa-terminal
comments: false
aliases:
  - /docs/start/cli/
  - /docs/start/cli-overview/
---

Use the optional `oink` CLI to create a site, inspect Hugo output, or preview a theme upgrade. Hugo renders the site. The CLI lives in its own repository and was still a local `0.1.0-dev` build.

## What it does {#capabilities}

| Command | Purpose |
| --- | --- |
| `oink init` | Create a site from the fixed Starter and select its languages. |
| `oink doctor` | Inspect tools, configuration, and the resolved theme source. |
| `oink check` | Build in a temporary directory and check links, anchors, resources, and supported outputs. |
| `oink dev` / `oink build` | Run Hugo's preview server or production build. |
| `oink upgrade` | Preview changes to the theme's module files before applying them. |

The source revision below has six commands and supports JSON with `--json`. The October 4 local maintenance candidate also documented `new`, `move`, translation review, workspaces, artifact checks, and `--yaml`. Use those examples with a binary whose help lists the command or option. [Maintenance candidate](/docs/design/decisions/cli/)

## Try the local candidate {#try-locally}

In a fresh checkout of `oink-cli`, build with Go 1.26.0 or newer and Make.

```sh
cd oink-cli
git switch --detach 99d8e96a18f81b376f4715d47c82e6ac1ba0c46b
make deps
make build
./bin/oink --help
./bin/oink doctor --site ../my-docs
./bin/oink check --site ../my-docs
```

Replace `../my-docs` with your site directory. This CLI checks for Hugo Extended 0.168.0 or newer. Its Starter uses Hugo Extended 0.168.0 or newer, declares Go 1.27.0, and pins OINK v1.3.2.

`make deps` prepares the build dependencies. Site commands work offline with a prepared module cache. Add `--network` to an invocation that needs uncached inputs. `upgrade` previews the change. `dev` and `build` can write normal Hugo output and caches.

## Further reading {#further-reading}

- [October 4 maintenance candidate](/docs/design/decisions/cli/)
- [Maintenance roadmap](/docs/design/proposals/oink-cli-maintenance-roadmap/)

OINK {{< param version >}} · [Source manuscript](https://github.com/pgsty/oink.pgsty.com/blob/{{< param manuscript >}}/content/docs/cli.md)
