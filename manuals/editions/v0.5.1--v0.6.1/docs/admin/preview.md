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
hugo --gc --minify --printPathWarnings --panicOnWarning
```

The output goes to `public/`, which can be deployed independently of the source
tree. Each of the four switches does one thing:

| Switch | Description |
| --- | --- |
| `--gc` | Clears cached resources in `resources/_gen` that are no longer referenced |
| `--minify` | Minifies the HTML, CSS, JS and XML output |
| `--printPathWarnings` | Warns when two pages collide on one output path, the commonest silent error on a multilingual site |
| `--panicOnWarning` | Fails the build on the first WARNING |
{.fields}

`--panicOnWarning` deserves its own note. Most of OINK's degradation paths warn
rather than error: a missing required giscus key, an unsupported
`params.comments.type`, a configuration key Hugo has deprecated — each prints one
WARNING and moves on. CI logs are rarely read line by line, so those reach
production. Putting this switch in the build command makes zero warnings the
condition for a passing build.

This site's CI build step (`.github/workflows/pages.yml`) is
`hugo --cleanDestinationDir --gc --minify --environment production
--printPathWarnings --panicOnWarning`, so any warning stops the deployment at
the build stage.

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

A container is not required. Two situations suit one: a team that needs a pinned
toolchain version, or one that would rather not install Hugo on every developer
machine.

```dockerfile {title="Dockerfile" collapse=16}
FROM debian:bookworm-slim

ARG HUGO_VERSION=0.164.0
ARG GO_VERSION=1.26.6
ARG TARGETARCH

RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates curl git \
    && curl -L -o /tmp/hugo.deb \
      "https://github.com/gohugoio/hugo/releases/download/v${HUGO_VERSION}/hugo_extended_${HUGO_VERSION}_linux-${TARGETARCH}.deb" \
    && apt-get install -y /tmp/hugo.deb \
    && curl -L -o /tmp/go.tgz \
      "https://go.dev/dl/go${GO_VERSION}.linux-${TARGETARCH}.tar.gz" \
    && tar -C /usr/local -xzf /tmp/go.tgz \
    && rm -rf /var/lib/apt/lists/* /tmp/hugo.deb /tmp/go.tgz

ENV PATH="/usr/local/go/bin:${PATH}"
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

Go is in the image because Hugo needs it to resolve and download the module when
the theme comes in as a Hugo Module. A site using a submodule, an offline
archive or a plain clone can drop Go, and the image gets much smaller.

> [!WARNING] Do not let root write `public/`
> A container process is root by default, the generated `public/` belongs to
> root, and the host cannot delete it. In a shared environment, map the user ID
> with `--user "$(id -u):$(id -g)"` (the production build command above already
> does).

The image needs no Node.js, npm or PostCSS, and should have no step fetching
remote browser assets. A network-isolated environment needs the base image and
those two packages mirrored in advance.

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

Acceptance in a network-isolated environment has to cover both the build stage
and the browser stage. Six steps:

1. Start from a verified theme archive and an empty module cache (`hugo mod clean --all`).
1. Block outbound HTTP, HTTPS and the Go module proxy.
1. Run the production build `hugo --gc --minify --printPathWarnings --panicOnWarning`.
1. Browse pages in both languages: a documentation page, a blog page, the home page, the 404.
1. Exercise search, the light/dark toggle, diagrams and content components.
1. Check subresource origins and confirm there is no unexpected remote host.
{.steps}

For the last step, use the output checker from a theme checkout matching your
pinned release. It needs Python 3, not this documentation site's test framework.
Replace both absolute paths below and use the same base URL as the build:

```bash {title="Terminal"}
python3 /path/to/oink/bin/check-output-security.py \
  --public /path/to/my-site/public --base-url https://docs.internal.example.com/
```

The script scans every `href` / `src` / `srcset` / `poster` and form `action` in
all four outputs, requiring each to be a site-relative path or `http` /
`https` / `mailto` / `tel`, and rejecting inline `on*` handlers and
`javascript:` URLs. An `<iframe>`, `<script>`, `<link>`, `<img>`, `<video>`,
`<audio>`, `<embed>`, `<object>` or `<source>` pointing at another host is an
error; where a site genuinely embeds third-party content, `--third-party`
permits it, and a multi-domain language configuration adds first-party hosts
with `--allow-host`.

One pass proves that commit in that environment. Run it again for every theme
candidate and after every bundled-dependency update.

## Verify {#verify}

A clean production build should look like this:

```bash {title="Terminal"}
rm -rf public resources/_gen
hugo --gc --minify --printPathWarnings
```

It passes on `Total in …` with no ERROR and no WARNING. Then confirm:

- The log has no npm, PostCSS, Autoprefixer or browser-asset download step. One appearing means upstream Docsy's process has crept into the configuration.
- `public/` has `sitemap.xml` and `robots.txt`, and `robots.txt` reads `Allow: /`.
- With local search enabled, each language has an index in `public/`: production filenames are `offline-search-index.<language>.<hash>.json`, while development omits the hash. Open search and confirm the actual `data-td-index-src` URL returns 200.
- Open representative pages with `hugo server`: one documentation page, one blog page, the home page and the 404, in both languages and both colour schemes.

For a failing build or a wrong result, see
[Troubleshooting](/docs/admin/troubleshooting/).

## Related {#related}

- [Deploy](/docs/admin/deploy/) — getting `public/` to GitHub Pages, Cloudflare or elsewhere
- [Troubleshooting](/docs/admin/troubleshooting/) — build, language, search and platform faults
- [From scratch and other install methods](/docs/start/from-scratch/) — Hugo Module, submodule or offline archive
- [Configuration](/docs/customize/config/) — every key in `hugo.yml`

OINK {{< param version >}} · [Source manuscript](https://github.com/pgsty/oink.pgsty.com/blob/{{< param manuscript >}}/content/docs/admin/preview.md)
