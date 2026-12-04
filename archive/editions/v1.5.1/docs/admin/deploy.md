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

First run a local [production build](/docs/admin/preview/#production-build)
with Hugo Extended 0.168.0 (using its built-in LibSass). Do not enable
`--panicOnWarning` or `HUGO_PANICONWARNING`; keep warnings visible and review
them (the upstream LibSass deprecation warning is expected).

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

If the source is on GitHub, one Actions workflow is sufficient. Actions builds
the site and publishes the output through the Pages deployment API. You do not
need a `gh-pages` branch. OINK Starter includes the file below. Copy it only if
you assemble a site manually.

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
  GO_VERSION: stable
  HUGO_VERSION: "0.168.0"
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
          go-version: ${{ env.GO_VERSION }}
          check-latest: true
          cache-dependency-path: go.sum

      - name: Configure GitHub Pages
        id: pages
        uses: actions/configure-pages@v6

      - name: Install Hugo Extended
        uses: peaceiris/actions-hugo@v3
        with:
          hugo-version: ${{ env.HUGO_VERSION }}
          extended: true

      - name: Record build tool versions
        run: |
          go version
          hugo version

      - name: Download OINK
        run: go mod download github.com/pgsty/oink

      - name: Build
        run: |
          hugo --cleanDestinationDir --gc --minify --environment production \
            --printPathWarnings \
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

OINK Starter ships this workflow. The following settings are required:

- `fetch-depth: 0` — if `enableGitInfo` is enabled, "last modified" and contributor information require the complete Git history. A shallow clone leaves them empty.
- `setup-go` plus `go mod download` — Hugo needs Go to resolve the theme as a Hugo Module. For a submodule installation, use `submodules: recursive` instead. For an offline archive, commit `themes/oink/`. With either alternative, remove both Go steps.
- `GOWORK: off` and `HUGO_MODULE_WORKSPACE: off` — exclude a local development `go.work` from the CI build. CI then verifies the published tag pinned in `go.mod`.
- `--baseURL "${{ steps.pages.outputs.base_url }}/"` — a project site's URL is `https://<OWNER>.github.io/<REPO>/`. Use the value computed by `configure-pages` instead of a hard-coded address.
Warnings remain visible for review. Do not enable `--panicOnWarning` or
`HUGO_PANICONWARNING`; the upstream LibSass deprecation warning is accepted.

In the repository, set Settings → Pages → Build and deployment → Source to
GitHub Actions. Push to `main`. Check the first run on the Actions tab.

For a custom domain, enter it in the Custom domain field on the same settings
page. Configure DNS as prompted. Then set `baseURL` in `hugo.yaml` to that
domain. If the publishing process requires a `CNAME` file, put it at
`static/CNAME`. Hugo copies it unchanged into `public/`.

{{< /tab >}}
{{< tab label="Cloudflare Pages" value="cloudflare" >}}

OINK Starter ships `.github/workflows/cloudflare-pages.yaml`, a Direct Upload
workflow. The production build stays in GitHub Actions and Wrangler uploads the
same `public/` artifact to a Cloudflare Pages project.

1. Create a **Direct Upload** Pages project. Its name defaults to the repository
   name. To override it, set repository variable `CLOUDFLARE_PROJECT_NAME`.
1. Add repository secrets `CLOUDFLARE_ACCOUNT_ID` and
   `CLOUDFLARE_API_TOKEN`. The token needs **Account → Cloudflare Pages → Edit**.
1. Run **Deploy to Cloudflare Pages** manually once. To deploy every push to
   `main`, set repository variable `CLOUDFLARE_PAGES_ENABLED=true`.
1. The canonical URL defaults to `https://<project>.pages.dev/`. Set
   `CLOUDFLARE_SITE_URL` when a custom domain becomes production.
{.steps}

The workflow pins Hugo Extended 0.168.0, reads Go from `go.mod`, disables local
module workspaces, and builds with Hugo Extended 0.168.0 and visible warnings
before upload. It is the
recommended reproducible path for Starter users.

You can also use Cloudflare Git integration as a separate mode. Set the build
command to `hugo --gc --minify --printPathWarnings`, the output
directory to `public`, Hugo to `0.168.0`, and Go to `1.27`. For one project,
use either Git integration **or** the Direct Upload workflow, and build preview
deployments with their own preview URL and a non-production environment so they
remain unindexed.

{{< /tab >}}
{{< tab label="Others" value="other" >}}

**Netlify** — build command `hugo --gc --minify`, publish directory `public`,
environment variable `HUGO_VERSION`. The same settings can live in the
repository:

```toml {title="netlify.toml"}
[build]
command = "hugo --gc --minify --printPathWarnings "
publish = "public"

[build.environment]
HUGO_VERSION = "0.168.0"
```

If the theme is a submodule, enable recursive submodule checkout. For a Hugo
Module, install Git and Go in the build environment. Use the same Hugo version
for production and preview, unless the preview tests an upgrade.

**Vercel** — set the build command to `hugo --gc --minify`, the output directory
to `public`, and environment variable `HUGO_VERSION`. No npm install is required.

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

After a build, run `hugo deploy`. It compares the remote output with `public/`
and uploads only changed files. If you supply `cloudFrontDistributionID`, it
also invalidates the CDN cache. Without `--target`, it uses the first target.
Use `--dryRun` first to inspect the proposed changes.

Two prerequisites apply. The Hugo binary must be built `withdeploy`, as shown
by `hugo version`. Supply cloud credentials through the standard environment
variables or configuration file. On AWS, first confirm access with `aws s3 ls`.

**Offline packaging** — for a network-isolated environment, build on a connected
machine. Transfer the output as one package. Choose your archive path and use a
new release name for every artifact. On the Linux host, you need write access
to `/var/www/oink` and GNU `mv`. The path `current` must be absent or a symlink.
The path `current.next` must not already exist. Configure Nginx or Caddy to
serve `current`, as shown above. Configure this on the host, not in Hugo.

```bash {title="Terminal"}
hugo --cleanDestinationDir --gc --minify --baseURL "https://docs.internal.example.com/" &&
  tar -czf oink-site-20260929-01.tar.gz -C public .

```

After the build and packaging succeed, transfer the archive to the Linux host.
Run the following commands there. Use a new release name for every artifact:

```bash {title="Linux host"}
release_dir=/var/www/oink/releases/20260929-01
mkdir -p /var/www/oink/releases
mkdir "$release_dir" &&
  tar -xzf oink-site-20260929-01.tar.gz -C "$release_dir" &&
  test -f "$release_dir/index.html" &&
  ln -s "$release_dir" /var/www/oink/current.next &&
  mv -Tf /var/www/oink/current.next /var/www/oink/current
```

The command chain switches `current` only after it creates a new directory,
extracts the archive successfully, and confirms that `index.html` exists.
Then check the deployed pages. Retain the previous release directory for
rollback. Never unpack a release over an existing release directory.

Use the target environment's `baseURL` for the initial build. If you change it,
build again.

**A host without Go** — the Hugo Module method requires Go in the build
environment. If the platform does not provide Go, use a Git submodule or an
offline archive. For a submodule, run `git submodule update --init` before the
build. For an archive, commit `themes/oink/`. See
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

The theme's scripts, fonts and icons are all served from your own origin, but
`script-src 'self'; style-src 'self'` alone still blocks parts of an ordinary
OINK page. The theme writes small inline scripts that set the color mode and
the page shell's state before the first paint, inline styles for the
initial canvas, theme colors and font roles, and `style` attributes on some
components; Markmap adds inline configuration and styles. OINK ships no
ready-made policy, CSP hashes or nonce injection, so derive the policy from
your own built output.

Features you enable add their own requirements:

- Inline HTML and scripts that authors write under `renderer.unsafe: true` are the site's to review.
- [ECharts `$fn:` callbacks](/docs/components/echarts/#callbacks): the site registers its functions on `window.OinkEchartsFunctions`, so the registering script's origin belongs in `script-src`.
- [Analytics scripts](/docs/admin/analytics/#other-analytics): the script you insert, and the host it reports to.
- [Local PlantUML rendering](/docs/components/plantuml/#limits): same-origin scripts, `wasm-unsafe-eval` in `script-src` to compile WebAssembly, and `blob:` in `img-src`. No rendering-service origin is needed.
- [Remote API specifications](/docs/write/openapi/#spec-file) and [self-hosted diagram services](/docs/components/plantuml/#server): their origins in `connect-src` and `img-src`.
- [giscus](/docs/admin/comments/#privacy): both `script-src` and `frame-src`.
- [Duo view](/docs/customize/i18n/#bilingual-view) and ReDoc API references render in same-origin frames, so `frame-src` (or `child-src`) must allow `'self'`, and responses must allow same-origin framing (no `X-Frame-Options: DENY` or `frame-ancestors 'none'`). Duo view also adds an inline bootstrap script to every HTML page, which changes the script hashes.

Hash each inline script and style block you allow from the final deployed
bytes, or have the host inject a fresh nonce into both the policy header and
the matching tags on every response. A `<style>` nonce does not cover
`style="…"` attributes, which need `style-src-attr` of their own. Hashes
change with content, configuration, minification and theme upgrades, so
recompute them after each.

Start from a minimal policy that covers only the features you have reviewed,
and add permissions one at a time: keep ECharts options as pure data when no
callback is needed, review author-written inline scripts, and add a remote
origin only for an integration the site explicitly enabled. The output
checker in [Verifying an offline build](/docs/admin/preview/#air-gapped) lists
every subresource origin, which is a good starting inventory. Ship the policy
as `Content-Security-Policy-Report-Only` first, and enforce it only after
light/dark startup, shell state, menus and every enabled component work in
the browser.

## Acceptance checklist {#checklist}

After deployment, complete this table. The first four checks concern build-time
output. Check the remaining items at the real URL.

| Check | How to confirm |
| --- | --- |
| A successful build with reviewed diagnostics | The build command carries `--printPathWarnings` and the log has `Total in …`; the upstream LibSass warning is accepted |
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
