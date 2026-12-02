---
title: Troubleshooting
linkTitle: Troubleshooting
description: "Find the cause and fix of a build, language, search or hosting problem from its symptom, and check a site before you publish it."
weight: 60
search_keywords: [troubleshooting, error, build failure, no search results, 404, baseURL, checks, debug]
aliases:
  - /docs/tutorial/troubleshooting/
---

When something goes wrong, run a clean production build first and read from the
first error; the ones after it are usually cascades:

```bash {title="Terminal"}
rm -rf public resources/_gen
hugo --gc --minify --printPathWarnings --logLevel info
```

An npm, PostCSS, Autoprefixer or browser-asset download step in the log means
upstream Docsy's process has crept into the configuration. A consuming OINK
build is one Hugo command.

The four tables below are organized as symptom → cause → fix. Find the symptom
row; there is no need to read from the top.

## Build {#build}

| Symptom | Cause | Fix |
| --- | --- | --- |
| The build demands a newer Hugo | The standard build is installed rather than Extended, or the version is below {{< param hugoMinVersion >}} | `hugo version` output must contain `extended`. With several Hugos installed, check `PATH` and any version pinning before installing another |
| `module "github.com/pgsty/oink" not found` | The theme did not resolve | Hugo Module: check `hugo mod graph`, `go.mod`, `go.sum`, and any stray workspace or replace. Submodule: does CI run `git submodule update --init` before Hugo. Archive / clone: `theme:` must match the directory name under `themes/` |
| Module download hangs or times out | The Go module proxy is unreachable | Hugo pulls modules through Go, so `GOPROXY` applies. In mainland China, `export GOPROXY=https://goproxy.cn,direct`; in an isolated environment, use an offline archive or commit `themes/oink/` |
| `{.cards}`, `{.steps}`, `{caption=…}` appear as literal text | The site has not enabled Goldmark block attributes | The three settings below must be in the site's own `hugo.yml`; Hugo does not merge a theme's `markup` configuration |
| An image with an attribute line is wrapped in `<p>` and the caption does nothing | `wrapStandAloneImageWithinParagraph: false` is missing | As above; add all three together |
| Inline HTML is escaped into text | `renderer.unsafe: true` is missing | As above |
| `\(…\)` `$$…$$` display literally | The site has not enabled Goldmark passthrough | See [Math](/docs/components/math/); `math: true` is not the switch |
| `shortcode "tabs" must be closed or self-closed` | A `{{</* tabs */>}}` has no matching `{{</* /tabs */>}}` | The error carries `file:line:column`; add the closing marker there |
| `template for shortcode "tabs" not found` | The body calls a shortcode that does not exist, or quotes shortcode syntax without escaping it | Documentation that explains shortcode syntax must escape it: add `/*` and `*/` inside the opening and closing markers so Hugo treats it as text rather than a call. A misspelled name is simply corrected |
| `... attributes: unknown attribute "witdh" at ...` | An attribute-line key is misspelled or not permitted | The warning names the allowed keys and ignores the bad attribute; `style` and `on*` are likewise dropped. `--panicOnWarning` turns it into a publishing failure |
| `shortcode "field": unsupported parameter "colour" at ...` | A shortcode parameter name is wrong | The warning names the shortcode, parameter, file, and line, then ignores the unsupported parameter or component. Ordinary preview remains usable; strict publishing fails |
| `invalid params.ui.page_width "widee" (allowed: normal \| wide \| full) -- using "normal"` | A *configuration* or front matter value is not one of the accepted ones | Configuration degrades instead of stopping, so one typo does not serve HTTP 500 on every URL under `hugo server`. The message names the key, the value and the fallback used. Build with `--panicOnWarning` and it cannot ship |
| A page setting has no effect and nothing is reported | The key was written inside a `ui:` block in front matter | Page keys sit at the top level of the front matter — the site key with `ui.` dropped. A `ui:` block there is read by nobody and reported by nobody; see [Page parameters](/docs/write/frontmatter/) |
| The build passes but production is missing something | A WARNING nobody read | Add `--panicOnWarning` to the build command. An invalid configuration value, a missing required giscus key, an unsupported `comments.type` and Hugo's deprecation notices are all warnings |

The three Goldmark settings:

```yaml {title="hugo.yml"}
markup:
  goldmark:
    parser:
      wrapStandAloneImageWithinParagraph: false
      attribute:
        block: true
    renderer:
      unsafe: true
```

The two commonest shortcode errors look like this; note the trailing
`file:line:column`:

```text {title="build output" copy=false}
ERROR error building site: assemble: failed to create page from pageMetaSource /a:
  "…/content/docs/x.md:4:1": failed to extract shortcode:
  shortcode "tabs" must be closed or self-closed

ERROR error building site: assemble: failed to create page from pageMetaSource /a:
  "…/content/docs/x.md:4:5": failed to extract shortcode:
  template for shortcode "tabs" not found
```

## Language {#language}

| Symptom | Cause | Fix |
| --- | --- | --- |
| A translated page does not appear | Four possibilities, in order | ① `hugo.yml` has `languages.zh` with a `weight`; ② the filename is `page.zh.md`, with `zh` lowercase; ③ the translation's front matter has no `draft: true` and no future `date`; ④ routing metadata matches the source file |
| Switching language lands on the home page | Hugo found no translation | The switcher falls back to the target language's home page when a page has no translation. Add the translation file to link the two pages |
| An anchor link opens the page but does not scroll | The translated heading text differs, so the generated ID does too | Set the English ID explicitly on the translated heading: `## 安装 {#installation}`. If a heading contains a shortcode or inline HTML, read its ID from the English page's rendered HTML instead of guessing |
| Menus or home page sections are untranslated | They live in configuration and data files, not pages | Menus are in `languages.<lang>.menus`, home sections in `data/home/<lang>.yaml`, interface strings in `i18n/<lang>.yaml`. See [Languages](/docs/customize/i18n/) |

## Search {#search}

| Symptom | Cause | Fix |
| --- | --- | --- |
| A search box that never returns results | No index was generated | Check `params.offline_search` and open search. Inspect the page's `data-td-index-src` URL in Network. Production uses `offline-search-index.<language>.<hash>.json`. Development omits the hash. If the index is absent during `hugo server`, also check `offline_search_on_serve` |
| The index file 404s | A wrong `baseURL` | For a subpath deployment, an incorrect `baseURL` is the most common cause of an index 404. Check the requested index URL in the browser's network panel. See [Deploy](/docs/admin/deploy/#baseurl) |
| Search fails under `hugo server` but works in a build | The site turned the preview index off | `params.offline_search_on_serve` defaults to `true`, so preview matches production. An explicit `false` skips preview index generation. Remove that setting or restore `true` |
| Chinese queries find nothing | Usually not a tokenization problem | A CJK query uses the theme's substring fallback. First, open the Chinese page's actual `data-td-index-src` URL. Confirm that the Chinese index contains its content. Then check tokenization |
| A new page is not found while old ones are | The index is build output | Rebuild. Under `hugo server`, wait for the rebuild after editing |
| `params.search.algolia requires explicit appId, apiKey, and indexName values` | The three Algolia keys are incomplete | All three must be given explicitly; the theme will not use another project's DocSearch credentials. If Algolia is not wanted, delete the block |
| The command palette finds no content | Command actions and full-text search are separate | If the index is unavailable, the palette still opens and reports this condition. Page actions and commands still work. See [Command palette](/docs/customize/panel/) |

## Platform {#platform}

| Symptom | Cause | Fix |
| --- | --- | --- |
| A 404 or missing styles on GitHub Pages | A project site's URL carries the repository path and `baseURL` does not | Use `--baseURL "${{ steps.pages.outputs.base_url }}/"` from the workflow. Do not hard-code the address. See the complete workflow in [Deploy](/docs/admin/deploy/#hosts) |
| "Last modified" and contributors are empty on GitHub Pages | The checkout is shallow | Add `fetch-depth: 0` to `actions/checkout`. The setting `enableGitInfo` requires the complete history |
| A Cloudflare Pages build says Hugo is too old | The build image's default Hugo is older than the theme requires | Set `HUGO_VERSION` in both the Production and Preview environments, and set `SKIP_DEPENDENCY_INSTALL=1` |
| The host's build cannot fetch the theme | The build environment has no Go | Hugo Modules require Go. If the platform does not provide it, use a submodule or commit `themes/oink/` |
| CI output differs from local | `go.work` took part in the CI build | Set `GOWORK: off` and `HUGO_MODULE_WORKSPACE: off` in CI so it reads only the version pinned in `go.mod` |
| A preview deployment got indexed | The preview was built in the production environment too | Do not pass `--environment production` for previews. A non-production build emits `noindex` and `Disallow: /`. See [Analytics and SEO](/docs/admin/analytics/#robots) |
| macOS reports too many open files | Live preview watches more files than the shell limit allows | First exclude generated and irrelevant directories from the watch. These usually cause the problem. Then, if necessary, consider `ulimit -n` |
| Slow, or missed changes, under WSL | Working across a Windows mount point | Run Hugo on paths inside the Linux filesystem. Cross-filesystem change notifications and permission behavior can break live reload |
| Bootstrap / Font Awesome / Lunr / Mermaid assets are missing | An incomplete distribution | Do not substitute a CDN URL. Confirm that `assets/third_party/`, `assets/js/third_party/`, `static/webfonts/`, and `VENDOR.json` are present. If a file is missing, download the same pinned version again |

## Checks a site can run {#site-checks}

Run the build in your site's root. The output checker is a separate script
from a theme checkout matching your pinned release: replace `/path/to/oink`,
`/path/to/my-site/public`, and the base URL with your values. The remaining
commands are examples from this documentation repository's test harness,
not commands supplied to every OINK consumer.

| Check | Command | What it covers |
| --- | --- | --- |
| A zero-warning build | `hugo --printPathWarnings` | Duplicate output paths, invalid parameters, incomplete external integrations |
| Output trust check | `python3 /path/to/oink/bin/check-output-security.py --public /path/to/my-site/public --base-url https://my-site.example/` | Every `href` / `src` in all four outputs is site-relative or `http(s)` / `mailto` / `tel`; no `javascript:` URL and no inline `on*` handler; a cross-site `<iframe>`, `<script>` or `<img>` needs an explicit `--third-party` |
| Translation parity | `node scripts/check-doc-translations.mjs --public public` | Whether each English page has a Chinese counterpart, and whether the rendered heading IDs line up; misaligned anchors surface here |
| The full gate | `npm test` | Runs the six below in sequence |
{.fields}

What each of the six covers:

- `test:base` — builds once, then runs the Markdown style, translation parity, rendered Markdown and link checks.
- `test:hugo-build` — build assertions: blog metadata, RSS, content components, and a deprecation-free build.
- `test:md-output` — byte-level golden comparison of the Markdown and `llms.txt` output. Changing a component's Markdown shape fails here.
- `test:alt-site` — builds once per alternate configuration in `tests/fixtures/*.yml`, confirming the combinations still come up.
- `test:favicons` — golden comparison of the head output.
- `test:release-pin-contract` — whether the version the site advertises matches the one pinned in `go.mod`.

Browser behaviour is a separate suite: `npm run test:browser` runs the
Playwright accessibility (axe WCAG AA), responsive shell, keyboard navigation,
content component, code block and scenario component suites in turn.

> [!TIP] `check-output-security.py` lives in the theme repository
> It sits under the theme's `bin/`, is a product-level trust check any OINK site
> can run, and depends on no site test framework. Keep the theme-tool path and
> your site's output path distinct; the complete example is in
> [Verifying an offline build](/docs/admin/preview/#air-gapped).

## Diagnostic habits {#habits}

If the tables do not cover the problem, use these diagnostic steps:

- Reproduce the problem with a pinned Hugo Extended version. Avoid an environment with an unpinned version.
- Clear `public/` and `resources/_gen` and rebuild, to rule out stale caches.
- Compare the development and production configuration layers; many production-only problems are environment differences.
- Read the first error. Later errors may result from it.
- Use a minimal page to distinguish "theme behaviour" from "site override". Put the suspect content on its own page. Re-enable site overrides in batches until a batch causes the problem.
- Look at the failing page's browser console and network panel, especially the paths of any 404 resources.

## Getting help {#getting-help}

When you open an issue, include the complete `hugo version` output, the theme
version from `hugo mod graph | grep oink`, the first complete error, and a
minimal page or site that reproduces it. With those four, nobody has to ask
you for more details first.

- Theme and documentation issues: <https://github.com/pgsty/oink/issues>
- Issues with this site's content: <https://github.com/pgsty/oink.pgsty.com/issues>
- Upstream Docsy compatibility discussion: <https://github.com/google/docsy/discussions>

## Related {#related}

- [Local preview](/docs/admin/preview/) — clean builds, clearing caches, containers and workspaces
- [Deploy](/docs/admin/deploy/) — `baseURL`, the checklist and rollback
- [Upgrade](/docs/admin/upgrade/) — problems an upgrade introduces, and the migration toolkit
- [Search](/docs/customize/search/) — index scope, ranking and Algolia
- [Languages](/docs/customize/i18n/) — language configuration and the anchor alignment process

OINK {{< param version >}} · [Source manuscript](https://github.com/pgsty/oink.pgsty.com/blob/{{< param manuscript >}}/content/docs/admin/troubleshooting.md)
