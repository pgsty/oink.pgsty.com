---
title: Local preview
linkTitle: Local preview
description: "Watch your changes render as you save with hugo server, then build the public/ directory you deploy."
weight: 10
search_keywords: [local preview, hugo server, development server, drafts, production build, container, Docker, cache, offline, air-gapped]
aliases:
  - /docs/tutorial/container/
  - /docs/deploy/local/
---

Use `hugo server` to preview local changes. Use `hugo` to produce a `public/`
directory that you can deploy to any static host. Install Hugo Extended
({{< param hugoMinVersion >}} or newer) on the machine. If you install the theme
as a Hugo Module, also install Go. The build does not require Node.js, npm, or
PostCSS. Only this repository's regression checks use those tools.

## The preview server {#hugo-server}

Run `hugo server` from the site root, the directory that holds `hugo.yml`, and
open <http://localhost:1313/>. Each save, and each switch of Git branch,
triggers a rebuild and a browser refresh. The first start is slower because
Hugo downloads the theme module into its cache; later starts read the cache.

## The switches worth knowing {#server-flags}

| Switch | Default | What it does |
| --- | --- | --- |
| `-D` / `--buildDrafts` | off | Also builds pages with `draft: true` |
| `-F` / `--buildFuture` | off | Also builds pages whose `date` / `publishDate` is in the future |
| `-E` / `--buildExpired` | off | Also builds pages whose `expiryDate` has passed |
| `--disableFastRender` | off | Re-renders the whole site on every change instead of only the pages Hugo thinks changed |
| `-M` / `--renderToMemory` | off (writes to disk) | Serves from memory and writes nothing to `public/` |
| `-N` / `--navigateToChanged` | off | Sends the browser to the page you just saved |
| `--bind` | `127.0.0.1` | The listen address; use `0.0.0.0` to reach the server from your LAN or from outside a container |
| `-p` / `--port` | `1313` | The listen port |
| `--minify` | off | Minifies the preview as well, to reproduce production rendering |
| `--printPathWarnings` | off | Warns when two pages write to the same output path |
{.fields meta="default"}

A good combination while writing:

```bash {title="Terminal"}
hugo server -DFE \
  --disableFastRender --renderToMemory --minify \
  --printPathWarnings --logLevel info
```

`-DFE` is short for `-D -F -E`, so drafts, future-dated and expired pages all
appear while you work on them. `--renderToMemory` keeps those pages out of
`public/`, so a later deploy cannot pick them up by accident.

### A change that did not take effect {#fast-render}

By default Hugo re-renders only what it judges affected by a change, and edits
to layouts, configuration, `data/` or an `include`d file sometimes slip past
that judgment. When a page looks unchanged:

1. Restart with `--disableFastRender`.
1. Force a browser reload (`Cmd`/`Ctrl` + `Shift` + `R`) to rule out the browser cache.
1. If the page is still stale, [clear the caches](#clean-caches) and restart.
{.steps}

### Reaching it from another device {#bind}

The server listens on `127.0.0.1` only, so a phone or another computer cannot
reach it. Bind to every interface and give the address the other device will
use:

```bash {title="Terminal"}
hugo server --bind 0.0.0.0 --port 1313 --baseURL http://192.168.1.10:1313/
```

Without `--baseURL`, the page opens but its absolute links, the stylesheet and
the search index among them, still point at `localhost`.

## Production build {#production-build}

Build deployable output with `hugo`, not `hugo server`:

```bash {title="Terminal"}
hugo --gc --minify --printPathWarnings
```

Hugo writes the output to `public/`. You can deploy it independently of the
source tree. The four switches have these functions:

| Switch | Description |
| --- | --- |
| `--gc` | Clears cached resources in `resources/_gen` that are no longer referenced |
| `--minify` | Minifies the HTML, CSS, JS and XML output |
| `--printPathWarnings` | Warns when two pages use the same output path. This is the most common silent error on multilingual sites |
{.fields}

Use Hugo Extended 0.168.0 and leave warnings visible. Do not enable
`--panicOnWarning` or `HUGO_PANICONWARNING`: Hugo's upstream LibSass deprecation
warning is accepted. Invalid giscus settings or unsupported theme values also
warn and fall back; review these diagnostics and the rendered output before
publication.

This site's CI uses the production command above, with local module
replacements and workspaces disabled for published-pin acceptance.

### baseURL and the build environment {#baseurl-and-environment}

`baseURL` lives in `hugo.yml` and can be overridden on the command line:

```yaml {title="hugo.yml"}
baseURL: https://oink.pgsty.com
```

```bash {title="Terminal"}
hugo --minify --baseURL "https://example.com/docs/"
```

When deploying to a subpath, `--baseURL` must include that path segment; the
details are in [Deploy](/docs/admin/deploy/#baseurl).

Select the build environment with `-e` / `--environment`. The default is
`production` for `hugo` and `development` for `hugo server`. This choice has
three visible effects in OINK:

- Only `production` emits `<meta name="robots" content="index, follow">`. Other environments emit `noindex, nofollow`.
- In `production`, `robots.txt` contains `Allow: /`. In other environments, it contains `Disallow: /`.
- Only `production` renders Hugo's Google Analytics template, and only there are static assets fingerprinted with SRI.

For preview deployments, including PR previews and staging, use a
non-production environment. The output automatically disables analytics and
requests no indexing:

```bash {title="Terminal"}
hugo --minify --environment staging --baseURL "$PREVIEW_URL"
```

## Previewing in a container {#container}

A container is optional. Use one if your team needs a pinned toolchain version
or does not want to install Hugo on every developer's machine.

```dockerfile {title="Dockerfile" collapse=16}
FROM debian:bookworm-slim

ARG HUGO_VERSION=0.168.0
ARG GO_VERSION=1.27.3
ARG TARGETARCH

RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates curl git \
    && curl --fail --location -o /tmp/hugo.deb \
      "https://github.com/gohugoio/hugo/releases/download/v${HUGO_VERSION}/hugo_extended_${HUGO_VERSION}_linux-${TARGETARCH}.deb" \
    && apt-get install -y /tmp/hugo.deb \
    && curl --fail --location -o /tmp/go.tgz \
      "https://go.dev/dl/go${GO_VERSION}.linux-${TARGETARCH}.tar.gz" \
    && tar -C /usr/local -xzf /tmp/go.tgz \
    && rm -rf /var/lib/apt/lists/* /tmp/hugo.deb /tmp/go.tgz

RUN case "${TARGETARCH}" in \
      amd64) sass_arch=x64; sass_sha=a530ee08d5792c80bdb9d9614b45fb58219c890cb42a280a80775f0af9c29582 ;; \
      arm64) sass_arch=arm64; sass_sha=40c7a1946f654163daab34d3824cf572d2e72cc48a2efcf9ca0a33140007d374 ;; \
      *) exit 1 ;; \
    esac \
    && curl --fail --location -o /tmp/sass.tgz \
      "https://github.com/sass/dart-sass/releases/download/1.105.2/dart-sass-1.105.2-linux-${sass_arch}.tar.gz" \
    && echo "${sass_sha}  /tmp/sass.tgz" | sha256sum --check \
    && tar -C /opt -xzf /tmp/sass.tgz \
    && rm /tmp/sass.tgz

ENV PATH="/usr/local/go/bin:/opt/dart-sass:${PATH}"
WORKDIR /src
EXPOSE 1313
ENTRYPOINT ["hugo"]
CMD ["server", "--bind", "0.0.0.0", "--disableFastRender"]
```

```bash {title="Terminal"}
docker build -t oink-hugo .

# preview: mount the site source, and the Go module cache with it
docker run --rm -it -p 1313:1313 \
  -v "$PWD:/src" \
  -v "$HOME/go/pkg/mod:/root/go/pkg/mod" \
  oink-hugo

# production build: override the default server command
docker run --rm --user "$(id -u):$(id -g)" \
  -v "$PWD:/src" \
  oink-hugo --gc --minify
```

The image includes Go because Hugo needs it to resolve and download a Hugo
Module. If the site uses a submodule, offline archive, or plain clone, you can
remove Go. This makes the image much smaller.

> [!WARNING] Do not let root write `public/`
> A container process runs as root by default. The generated `public/` belongs
> to root, so the host cannot delete it. In a shared environment, map the user
> ID with `--user "$(id -u):$(id -g)"`. The production build command above
> already does this.

The image requires no Node.js, npm, or PostCSS. It should not fetch remote
browser assets. For a network-isolated environment, mirror the base image and
the Hugo and Go packages in advance.

## Clearing caches {#clean-caches}

Hugo stores intermediate output in three places. Clear the smallest scope first:

| Directory / command | Contents | When to clear |
| --- | --- | --- |
| `public/` | The previous build's output | A deleted page remains live. You can also let the build clear this directory with `hugo --cleanDestinationDir` |
| `resources/_gen/` | Processed images and compiled CSS | Image processing parameters, fonts, or the accent color changed, but the page still shows the old appearance |
| `hugo mod clean` | The Hugo Module cache | The theme version changed, but the old version still resolves. Add `--all` to clear the complete module cache |
{.fields}

```bash {title="Terminal"}
rm -rf public resources/_gen
hugo mod clean          # only the modules this project uses
hugo mod clean --all    # the whole module cache; the next build downloads again
```

Add both `public/` and `resources/` to `.gitignore`. Never commit generated output.

## Previewing against a theme checkout {#theme-workspace}

When you change the theme and the site together, point the preview at your
local theme checkout for one command with `HUGO_MODULE_REPLACEMENTS`. `go.mod`
stays untouched, so the substitution cannot be committed by accident:

```bash {title="Terminal"}
HUGO_MODULE_REPLACEMENTS='github.com/pgsty/oink -> /absolute/path/to/oink' hugo server
```

[From scratch](/docs/start/from-scratch/#local-theme-checkout) shows the
directory layout and the Go workspace alternative.

> [!WARNING] A replacement hides the version you pinned
> While the variable is set or a Go workspace is active, every build uses the
> local checkout, whatever `go.mod` says, and a CI job can inherit either. To
> build the published release, unset `HUGO_MODULE_REPLACEMENTS`, set
> `GOWORK=off` and `HUGO_MODULE_WORKSPACE=off`, look for permanent `replace`
> directives in `go.mod` and the Hugo configuration and for a `_vendor/` copy,
> then confirm the exact version with `hugo mod graph` in that same
> environment. Never commit a workspace file that names a path on your
> machine.

## Verifying an offline build {#air-gapped}

If the site must work in a network-isolated environment, test both the build
and the browser with the network cut off:

1. Start from a verified theme archive and an empty module cache (`hugo mod clean --all`).
1. Block outbound HTTP, HTTPS and the Go module proxy.
1. Run the production build `hugo --gc --minify --printPathWarnings`.
1. Browse pages in every language: a documentation page, a blog page, the home page, the 404.
1. Use search, the light/dark toggle, diagrams and the content components the site relies on.
1. Check every subresource origin and confirm that no unexpected remote host appears.
{.steps}

For the last step, run the output checker from a theme checkout of the same
release your site pins. It needs only Python 3. Replace both paths and use the
base URL you built with:

```bash {title="Terminal"}
python3 /path/to/oink/bin/check-output-security.py \
  --public /path/to/my-site/public --base-url https://docs.internal.example.com/
```

The script reads every `href`, `src`, `srcset`, `poster` and form `action` in
the HTML, print, Markdown and RSS output. Each must be a site-relative path or
use `http`, `https`, `mailto` or `tel`, and inline `on*` handlers and
`javascript:` URLs are rejected. An `<iframe>`, `<script>`, `<link>`, `<img>`,
`<video>`, `<audio>`, `<embed>`, `<object>` or `<source>` that points to
another host is an error. If the site embeds third-party content on purpose,
pass `--third-party`; if its languages live on several domains, list the extra
first-party hosts with `--allow-host`.

A pass covers that build only. Run the check again after every theme upgrade.

## Verify {#verify}

Start from empty caches so nothing stale hides a problem:

```bash {title="Terminal"}
rm -rf public resources/_gen
hugo --gc --minify --printPathWarnings
```

The build passes when it ends with `Total in …` and reports no ERROR. Then
check:

- The log shows no npm, PostCSS, Autoprefixer or asset-download step. One that appears comes from leftover Docsy configuration.
- `public/` contains `sitemap.xml` and `robots.txt`, and `robots.txt` reads `Allow: /`.
- With local search enabled, `public/` holds an index per language, named `offline-search-index.<language>.<hash>.json` in production (development builds omit the hash). Open search and confirm that the URL in the page's `data-td-index-src` attribute returns 200.
- In `hugo server`, a documentation page, a blog page, the home page and the 404 render correctly in every language and in both color schemes.

After deployment, repeat the checks on the live site with the
[deployment checklist](/docs/admin/deploy/#checklist). For a build that fails
or looks wrong, see [Troubleshooting](/docs/admin/troubleshooting/).

## Related {#related}

- [Deploy](/docs/admin/deploy/) — getting `public/` to GitHub Pages, Cloudflare or elsewhere
- [Troubleshooting](/docs/admin/troubleshooting/) — build, language, search and platform faults
- [From scratch and other install methods](/docs/start/from-scratch/) — Hugo Module, submodule or offline archive
- [Configuration](/docs/customize/config/) — every key in `hugo.yml`

OINK {{< param version >}} · [Source manuscript](https://github.com/pgsty/oink.pgsty.com/blob/{{< param manuscript >}}/content/docs/admin/preview.md)
