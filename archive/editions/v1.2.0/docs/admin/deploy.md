---
title: Deploy
linkTitle: Deploy
description: "Publish public/ to GitHub Pages, Cloudflare Pages or any static host, with the right baseURL, CI settings, security policy, checks and rollback."
weight: 20
search_keywords: [deploy, publish, GitHub Pages, Cloudflare Pages, Netlify, Vercel, Nginx, object storage, hugo deploy, baseURL, subpath, CSP, hosting]
aliases:
  - /docs/deploy/
  - /docs/deploy/github-pages/
  - /docs/deploy/cloudflare/
  - /docs/deploy/other/
---

An OINK site produces a plain static directory. You can deploy it to any host
that serves static files. It requires no Node runtime, server-side rendering,
or build plugin. On the host, run one command with the correct Hugo version.
Publish `public/` and set `baseURL` to match the final address.

The prerequisite is a warning-free
[production build](/docs/admin/preview/#production-build) locally.

## Getting baseURL right {#baseurl}

A wrong `baseURL` is the most common deployment fault, and a quiet one: pages
open, but the search index returns 404, page-action links point elsewhere and
some assets fail to load.

At the root of a domain:

```yaml {title="hugo.yml"}
baseURL: https://docs.example.com
```

Under a subpath such as `https://example.com/docs/`, include the path:

```yaml {title="hugo.yml"}
baseURL: https://example.com/docs/
```

You can also override it at build time, which lets one source tree deploy to
several addresses:

```bash {title="Terminal"}
hugo --gc --minify --baseURL "https://example.com/docs/"
```

> [!WARNING] Do not fix a subpath with `canonifyURLs`
> Leave `canonifyURLs` at Hugo's default, `false`. OINK's templates and
> content links resolve against `baseURL`, so a wrong path means a wrong
> `baseURL`. Turning on `canonifyURLs` also rewrites relative links that were
> already correct, which makes the fault harder to find.

With local search enabled, open search on the deployed site and watch the
index request in the browser's Network panel: it must carry the right language
and subpath and return 200. Take the URL from the page's `data-td-index-src`
attribute instead of guessing it, because production filenames include a
content hash (`offline-search-index.<language>.<hash>.json`).

## Choosing a host {#hosts}

{{< tabs group="host" default="ghpages" label="Host" >}}
{{< tab label="GitHub Pages" value="ghpages" >}}

With the source on GitHub, one Actions workflow is enough: the build runs in
Actions and the output is published through the Pages deployment API, with no
`gh-pages` branch to maintain. OINK Starter already includes the file below;
copy it only when assembling a site manually.

```yaml {title=".github/workflows/github-pages.yaml" lineNos="inline" collapse=30}
name: Deploy to GitHub Pages

on:
  push:
    branches: [main]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: github-pages
  cancel-in-progress: false

env:
  HUGO_VERSION: 0.165.0
  # a workspace from a sibling checkout must never take part in a CI build
  GOWORK: off
  HUGO_MODULE_WORKSPACE: off
  HUGO_CACHEDIR: ${{ github.workspace }}/.hugo_cache

jobs:
  build:
    name: Build Pages artifact
    runs-on: ubuntu-latest
    steps:
      - name: Check out source
        uses: actions/checkout@v7
        with:
          fetch-depth: 0

      - name: Set up Go
        uses: actions/setup-go@v7
        with:
          go-version-file: go.mod
          cache-dependency-path: go.sum

      - name: Configure GitHub Pages
        id: pages
        uses: actions/configure-pages@v6

      - name: Install Hugo Extended
        run: |
          curl --fail --location --silent --show-error \
            --output "${RUNNER_TEMP}/hugo.deb" \
            "https://github.com/gohugoio/hugo/releases/download/v${HUGO_VERSION}/hugo_extended_${HUGO_VERSION}_linux-amd64.deb"
          sudo dpkg -i "${RUNNER_TEMP}/hugo.deb"

      - name: Download OINK
        run: go mod download github.com/pgsty/oink

      - name: Build
        run: |
          hugo --cleanDestinationDir --gc --minify --environment production \
            --printPathWarnings --panicOnWarning \
            --baseURL "${{ steps.pages.outputs.base_url }}/"

      - name: Upload Pages artifact
        uses: actions/upload-pages-artifact@v5
        with:
          path: public

  deploy:
    name: Deploy
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    needs: build
    steps:
      - name: Publish
        id: deployment
        uses: actions/deploy-pages@v5
```

That is the workflow shipped by OINK Starter. Several pieces cannot be removed:

- `fetch-depth: 0` — with `enableGitInfo` on, "last modified" and contributor information need the full Git history, and a shallow clone leaves them empty.
- `setup-go` plus `go mod download` — with the theme as a Hugo Module, Hugo needs Go to resolve it. A site installing the theme as a submodule uses `submodules: recursive` instead, and one using an offline archive commits `themes/oink/`; either way both steps go.
- `GOWORK: off` and `HUGO_MODULE_WORKSPACE: off` — keep a local development `go.work` from taking part in the CI build, so CI verifies the published tag pinned in `go.mod`.
- `--baseURL "${{ steps.pages.outputs.base_url }}/"` — a project site's URL is `https://<OWNER>.github.io/<REPO>/`, and `configure-pages` computes it, so it need not be hard-coded.
- `--panicOnWarning` — a warning means no publish.

In the repository, set Settings → Pages → Build and deployment → Source to
GitHub Actions, push to `main`, and watch the first run on the Actions tab.

A custom domain goes in the Custom domain field on that same settings page, with
DNS configured as prompted, after which `baseURL` in `hugo.yaml` becomes that
domain. Where the publishing flow needs a `CNAME` file in the output, put it at
`static/CNAME` and Hugo copies it into `public/` unchanged.

{{< /tab >}}
{{< tab label="Cloudflare Pages" value="cloudflare" >}}

OINK Starter ships `.github/workflows/cloudflare-pages.yaml`, a Direct Upload
workflow. The strict build stays in GitHub Actions and Wrangler uploads the
same `public/` artifact to a Cloudflare Pages project.

1. Create a **Direct Upload** Pages project. By default its name matches the
   repository; override it with repository variable `CLOUDFLARE_PROJECT_NAME`.
1. Add repository secrets `CLOUDFLARE_ACCOUNT_ID` and
   `CLOUDFLARE_API_TOKEN`. The token needs **Account → Cloudflare Pages → Edit**.
1. Run **Deploy to Cloudflare Pages** manually once. Set repository variable
   `CLOUDFLARE_PAGES_ENABLED=true` to deploy every push to `main`.
1. The canonical URL defaults to `https://<project>.pages.dev/`. Set
   `CLOUDFLARE_SITE_URL` when a custom domain becomes production.
{.steps}

The workflow pins Hugo Extended 0.165.0, reads Go from `go.mod`, disables local
module workspaces, and builds with `--panicOnWarning` before upload. It is the
recommended reproducible path for Starter users.

Cloudflare Git integration remains valid as a separate mode: configure build
command `hugo --gc --minify --printPathWarnings --panicOnWarning`, output
directory `public`, Hugo `0.165.0`, and Go `1.27`. Use Git integration **or**
the Direct Upload workflow for one project, not both. A preview deployment is
still not production proof; rebuild with its own URL and keep it unindexed.

{{< /tab >}}
{{< tab label="Others" value="other" >}}

**Netlify** — build command `hugo --gc --minify`, publish directory `public`,
environment variable `HUGO_VERSION`. The same settings can live in the
repository:

```toml {title="netlify.toml"}
[build]
command = "hugo --gc --minify --printPathWarnings --panicOnWarning"
publish = "public"

[build.environment]
HUGO_VERSION = "0.165.0"
```

With the theme as a submodule, enable recursive submodule checkout; with a Hugo
Module, the build environment needs Git and Go. Production and preview should
use one Hugo version, unless the preview environment exists to test an upgrade.

**Vercel** — the same three things: build command `hugo --gc --minify`, output
directory `public`, environment variable `HUGO_VERSION`. It likewise needs no
npm install.

**Any static server (Nginx / Caddy)** — serve an unchanged copy of `public/`.
The example below uses a `current` symlink to a release directory; create it
with the offline packaging steps below. Set the host's document root to that
link when configuring Nginx or Caddy:

```nginx {title="/etc/nginx/conf.d/docs.conf"}
server {
    listen 80;
    server_name docs.example.com;
    root /var/www/oink/current;
    index index.html;

    location / {
        try_files $uri $uri/ =404;
    }

    error_page 404 /404.html;
}
```

The site is purely static; there is no path to forward to an application server.

**Object storage** — Hugo has a `deploy` command; put the target in the
configuration:

```yaml {title="hugo.yml"}
deployment:
  targets:
    - name: aws
      URL: 's3://www.your-domain.tld'
      cloudFrontDistributionID: E9RZ8T1EXAMPLEID
```

Run `hugo deploy` after a build: it compares the remote with `public/`, uploads
only what changed, and invalidates the CDN cache when given a
`cloudFrontDistributionID`. Without `--target` it uses the first target, and
`--dryRun` shows what would change first. Two prerequisites: a Hugo binary built
`withdeploy` (visible in `hugo version`), and cloud credentials supplied through
the standard environment variables or configuration file (on AWS, confirm with
`aws s3 ls` first).

**Offline packaging** — in a network-isolated environment, build on a connected
machine and carry the output across as one package. Choose your own archive path
and a new release name for every artifact. On the Linux host, these commands
require write access to `/var/www/oink` and GNU `mv`; `current` must be absent or
a symlink, and `current.next` must not already exist. Configure Nginx or Caddy to
serve `current`, as above; this is a host setting, not a Hugo option.

```bash {title="Terminal"}
hugo --cleanDestinationDir --gc --minify --baseURL "https://docs.internal.example.com/" &&
  tar -czf oink-site-20260929-01.tar.gz -C public .

```

Only after the build and packaging succeed, transfer this archive to the Linux
host and run the following there. Use a new release name for every artifact:

```bash {title="Linux host"}
release_dir=/var/www/oink/releases/20260929-01
mkdir -p /var/www/oink/releases
mkdir "$release_dir" &&
  tar -xzf oink-site-20260929-01.tar.gz -C "$release_dir" &&
  test -f "$release_dir/index.html" &&
  ln -s "$release_dir" /var/www/oink/current.next &&
  mv -Tf /var/www/oink/current.next /var/www/oink/current
```

The command chain switches `current` only after a new directory is created,
extraction succeeds and `index.html` exists. Check the deployed pages afterward
and retain the previous release directory for rollback. Never unpack a release
over an existing release directory.

Build with the target environment's `baseURL` from the start; changing it requires
a new build.

**A host without Go** — the Hugo Module method needs Go in the build
environment. Where a platform does not provide it, switch to a Git submodule
(running `git submodule update --init` before the build) or an offline archive
(committing `themes/oink/`) — see
[From scratch and other install methods](/docs/start/from-scratch/).

{{< /tab >}}
{{< /tabs >}}

## Keeping preview deployments unindexed {#preview-builds}

Hugo's `-e` / `--environment` changes how OINK builds, not what the site
contains. Only a `production` build:

- emits `<meta name="robots" content="index, follow">` (other environments emit `noindex, nofollow`);
- writes `Allow: /` and a `Sitemap:` line to `robots.txt` (other environments write `Disallow: /`);
- renders the Google Analytics snippet;
- fingerprints the theme's scripts and stylesheets and adds SRI `integrity` attributes.

`hugo` defaults to `production`, even on a preview host, so build pull-request
previews and staging sites with another environment:

```bash {title="Terminal"}
hugo --gc --minify --environment staging --baseURL "$PREVIEW_URL"
```

The output then asks search engines to stay away and sends nothing to an
analytics service.

## Content Security Policy {#csp}

The bundled runtimes, fonts, and icons are same-origin assets. However,
`script-src 'self'; style-src 'self'` alone does not cover a normal OINK page.
The theme emits inline theme initialization and shell prepaint scripts. It
also emits inline styles for the initial canvas, theme colors, and font roles.
Some components have style attributes. Markmap adds inline configuration and styles.

The theme provides no general policy, automatic CSP hashes, or nonce injection.
The deployment must define its policy from the actual built output.

Additional features change the directives needed:

- Inline HTML and inline scripts written by authors, which are the author's responsibility under `renderer.unsafe: true`.
- [ECharts `$fn:` callbacks](/docs/components/echarts/#callbacks): the site registers callback functions on `window.OinkEchartsFunctions`. Include the registering script's origin in `script-src`.
- [Analytics scripts](/docs/admin/analytics/#other-analytics): the script the site inserts, and the destination it reports to.
- [Remote API specifications](/docs/write/openapi/#spec-file) and [self-hosted diagram services](/docs/components/plantuml/#server): these require permissions in `connect-src` and `img-src`.
- [giscus](/docs/admin/comments/#privacy): `script-src` and `frame-src` must both permit it.

Hash each permitted inline script/style block from the final deployed bytes.
Alternatively, have the host inject a fresh nonce into the response policy
and corresponding tags. A nonce on a style tag does not authorize style
attributes. Review those separately under `style-src-attr`. Recheck hashes
after changes to content, configuration, minification, or the theme. Start with
`Content-Security-Policy-Report-Only`. Before enforcement, test light/dark
startup, shell state, menus, and every enabled component. An origin scan alone
cannot establish CSP compatibility.

Start with a minimal policy that covers only reviewed features. Add permissions
one at a time. If ECharts needs no callback, keep its options as pure data.
Review inline scripts written by authors. Add a remote origin only for an
integration that the site explicitly enabled. First, you can scan output
subresource origins with the script in
[Verifying an offline build](/docs/admin/preview/#air-gapped).

## Acceptance checklist {#checklist}

Walk this table after deploying. The first four are build-time; the rest have to
be checked on the real URL.

| Check | How to confirm |
| --- | --- |
| A warning-free build | The build command carries `--printPathWarnings --panicOnWarning` and the log has `Total in …` |
| `baseURL` is correct | `<link rel="canonical">` in the page source points at the real production address, subpath included |
| Sitemap | `<baseURL>/sitemap.xml` resolves; a multilingual site has an index pointing at `/en/sitemap.xml` and `/zh/sitemap.xml` |
| robots | `<baseURL>/robots.txt` reads `Allow: /` with a `Sitemap:` line; a preview deployment should read `Disallow: /` |
| Search index | With local search enabled, the URL from `data-td-index-src` returns 200; production filenames contain a hash, and site search returns results |
| Markdown output | Appending `index.md` to any page URL returns plain text (where the site enabled `markdown` under `outputs.page`) |
| `llms.txt` | The primary and every enabled language root publish `llms.txt` where the site enabled `LLMS` under `outputs.home` |
| Enabled languages | Documentation, blog and home pages open in each, and switching language lands on the corresponding page rather than the home page |
| Appearance and interaction | The light/dark toggle, the print view and representative components (callouts, tabs, code block copy) all work |
| 404 | Visiting a path that does not exist shows the site's own 404 page |
{.fields}

The switches for `sitemap.xml`, `robots.txt`, `.md` and `llms.txt` are in
[Configuration](/docs/customize/config/), and the agent output details are in
[AI-agent support](/docs/customize/agents/).

## Rollback {#rollback}

Roll back a static site by publishing the last known-good build again. Never
patch files on the production host, because the next deploy silently undoes
the patch and nothing records what changed.

- GitHub Pages: find the last successful `Deploy to GitHub Pages` run under Actions and choose Re-run all jobs, or `git revert` the faulty commit and push.
- Cloudflare Pages, Netlify, Vercel: pick the last good deployment in the platform's list and promote it with Rollback or Publish deploy.
- Your own static server: point `current` back at the previous release directory kept by [offline packaging](#hosts). Do not extract the old archive over the new files; paths that only the newer release added would stay live.

On the Linux host, with the same symlink and GNU `mv` prerequisites as above,
replace the example with the release you kept:

```bash {title="Terminal"}
previous_release=/var/www/oink/releases/20260928-01
test -d "$previous_release" &&
  ln -s "$previous_release" /var/www/oink/current.next &&
  mv -Tf /var/www/oink/current.next /var/www/oink/current
```

Then open an old page at the public URL, and confirm that a path only the
rejected release added is gone.

If a theme upgrade caused the problem, roll back the version pin in `go.mod`
instead; see [Upgrade](/docs/admin/upgrade/#rollback).

## Related {#related}

- [Local preview](/docs/admin/preview/) — the production build, clearing caches and offline verification
- [Troubleshooting](/docs/admin/troubleshooting/) — 404s, empty search and platform-specific faults
- [Analytics and SEO](/docs/admin/analytics/) — being indexed correctly after launch
- [Upgrade](/docs/admin/upgrade/) — upgrading the theme and rolling it back
- [Configuration](/docs/customize/config/) — `baseURL`, `outputs` and the other site keys

OINK {{< param version >}} · [Source manuscript](https://github.com/pgsty/oink.pgsty.com/blob/{{< param manuscript >}}/content/docs/admin/deploy.md)
