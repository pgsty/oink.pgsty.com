---
title: API reference pages
linkTitle: API reference
description: "Render an OpenAPI specification as a browsable API reference with the bundled Swagger UI or Redoc, without a CDN."
weight: 70
search_keywords: [API, OpenAPI, Swagger, Swagger UI, Redoc, swagger, spec, specification]
---

Publish an API reference straight from the OpenAPI file your service already
has: save the file under `static/` and add one shortcode to a page. Choose
Swagger UI when readers should try requests from the page, or Redoc when they
mainly read endpoint descriptions and schemas. Both runtimes ship with the
theme and load only on pages that use them, so the site needs no CDN, and
Swagger UI's online validator is turned off. Remote specifications, and the
requests readers send to your API, still reach their own hosts.

## Where the specification file goes {#spec-file}

Put the specification under `static/`. Hugo publishes that folder unchanged at
the site root, so both shortcodes get a URL the browser can fetch:

```filetree {title="where the specification lives"}
- static/
  - openapi/
    - docs-demo.yaml    # published as /openapi/docs-demo.yaml
- content/
  - docs/
    - write/
      - openapi.md       # this page
```

Do not keep the file beside the page. Neither shortcode resolves page
resources: a `.yaml` file in a page bundle is published only when a template
asks for it, and naming it in a shortcode does not, so the browser gets a 404.

Both shortcodes also accept a remote `https://…` specification. Every page
view then depends on that host and reveals the reader's address and browser
details to it, so intranet sites and sites with a Content Security Policy
should serve a same-origin copy. Only `http` and `https` are accepted: any
other scheme, a protocol-relative `//host` or an empty value warns, and the
shortcode renders nothing.

To try the examples on your own site, save
[docs-demo.yaml](/openapi/docs-demo.yaml) as `static/openapi/docs-demo.yaml`.
It describes a demonstration cluster-management API with no server behind it.

## Swagger UI {#swaggerui}

`swagger` takes one named parameter, `src`: the specification's URL from the
site root. The theme resolves it like any other site URL, so it stays correct
when the site is deployed under a subpath:

```markdown {title="Source"}
{{</* swagger src="/openapi/docs-demo.yaml" */>}}
```

The page lists every operation as an expandable row with its request
parameters and response schemas. "Try it out" sends a real request to the
address in the specification's `servers` list; the demonstration file's
address does not answer.

## Redoc {#redoc}

`redoc` takes exactly one positional parameter, the specification path. A
second parameter warns and the shortcode renders nothing.

```markdown {title="Source"}
{{</* redoc "openapi/docs-demo.yaml" */>}}
```

{{< redoc "openapi/docs-demo.yaml" >}}

An `http` or `https` URL remains remote. Any other accepted value is a path
under `static/`. Leading and non-leading slash forms are equivalent. For
example, `openapi/docs-demo.yaml` and `/openapi/docs-demo.yaml` both become
`https://example.com/preview/openapi/docs-demo.yaml` when the site `baseURL` is
`https://example.com/preview/`. Unlike `swagger`, Redoc receives this absolute
URL based on `baseURL`.

The theme pins five attributes — `hide-hostname`, `hide-logo`,
`suppress-warnings`, `lazy-rendering`, `native-scrollbars` — and hides the
Redocly brand mark with CSS. Redoc's remaining attributes are not exposed to
authors. If a site needs them, override
`layouts/_shortcodes/redoc.html`.

## The dedicated page shell {#shell}

API reference pages are often wide and long. Use the `swagger` page type for
this layout:

```yaml {title="content/api/_index.md"}
---
title: Cluster management API
type: swagger
page_width: wide
cascade:
  type: swagger
---
```

`swagger` is one of the theme's default shell types (`params.ui.shell_types`
defaults to `[docs, book, blog, swagger, expo]`, and a site that overrides the list
needs to keep it). It differs from the `docs` shell in exactly two ways. It
adds a `td-swagger` class to `<body>` for styling hooks. It omits the version banner.
Sidebar, table of contents, breadcrumbs, pager and page end all behave normally.

Shells and page width are covered fully in
[Layouts and page types](/docs/customize/layout/).

## Output {#outputs}

| Output | What appears |
| --- | --- |
| HTML | Swagger UI and Redoc render the specification using the bundled JavaScript. |
| Print | Each widget becomes a labeled link to the specification. |
| Markdown | The link is labeled `OpenAPI specification` in English and `OpenAPI 规格文件` in Chinese. |
| RSS | The summary contains a clickable link to the specification. |

Describe important endpoints in the page text. Put anything feed readers need before the `<!--more-->` summary divider.

## Limits {#limits}

- Both widgets have upstream accessibility limitations: Swagger UI renders unnamed server controls and scrollable regions without keyboard access, and Redoc's operation descriptions fall below AA contrast ratios. If your site must meet strict accessibility requirements, document the key endpoints in Markdown prose as well.
- Swagger UI and Redoc can share a page, but the page gets long and loads both runtimes. Choose one for a production site.
- Several shortcodes on one page never collide: each container ID derives from the page address and the shortcode's position.
- There is no mock server. "Try it out" sends a real request to the address in `servers`.

## Verify {#verify}

1. Build with `hugo --printPathWarnings` and read the warnings.
2. Confirm the specification was published: `ls public/openapi/docs-demo.yaml`, or open `http://localhost:1313/openapi/docs-demo.yaml`.
3. Expand a few endpoints on the page and check that their schemas appear and that the browser console shows no 404 or cross-origin error.
4. Cut the machine off from the outside network while keeping the local preview server reachable, then reload. With local runtimes and a same-origin specification, the reference still appears.

## Related {#related}

- [Writing pages](/docs/write/pages/) — page front matter and body basics
- [Layouts and page types](/docs/customize/layout/) — `shell_types`, page width and the sidebar
- [AI-agent support](/docs/customize/agents/) — why a component that is interactive only in HTML needs prose beside it
- [Code Blocks](/docs/components/code/) — the lighter alternative of request / response examples instead of a whole UI

OINK {{< param version >}} · [Source manuscript](https://github.com/pgsty/oink.pgsty.com/blob/{{< param manuscript >}}/content/docs/write/openapi.md)
