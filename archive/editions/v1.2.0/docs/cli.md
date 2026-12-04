---
title: OINK CLI
linkTitle: CLI
description: "An introduction to the optional OINK command-line companion for Hugo sites. The CLI is still a draft."
weight: 80
type: docs
icon: fa-solid fa-terminal
comments: false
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
git switch --detach e623d93d589c49e5c58b8fae1bd5db720fc904cb
make deps
make build
./bin/oink --help
./bin/oink doctor --site ../my-docs
./bin/oink check --site ../my-docs
```

Replace `../my-docs` with your site directory. This CLI checks for Hugo Extended 0.160.1 or newer. Its Starter uses Hugo Extended 0.165.0 or newer, declares Go 1.27.0, and pins OINK v1.1.0.

`make deps` prepares the build dependencies. Site commands work offline with a prepared module cache. Add `--network` to an invocation that needs uncached inputs. `upgrade` previews the change. `dev` and `build` can write normal Hugo output and caches.

## Further reading {#further-reading}

- [Detailed usage guide](/docs/start/cli/)
- [October 4 maintenance candidate](/docs/design/decisions/cli/)
- [Maintenance roadmap](/docs/design/proposals/oink-cli-maintenance-roadmap/)

OINK {{< param version >}} · [Source manuscript](https://github.com/pgsty/oink.pgsty.com/blob/{{< param manuscript >}}/content/docs/cli.md)
