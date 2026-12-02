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
The specification goes under `static/`, is published unchanged at the site root,
and both shortcodes then receive a URL the browser can fetch:

```filetree {title="where the specification lives"}
- static/
  - openapi/
    - docs-demo.yaml    # published as /openapi/docs-demo.yaml
- content/
  - docs/
    - write/
      - openapi.md       # this page
```

Do not put the specification beside the page. `redoc` looks for a file of that
name in the content directory and builds a URL from it, but a `.yaml` in the
content directory is a page resource, and Hugo publishes one only when it is
referenced or processed. `redoc` builds a URL without referencing the resource,
so the browser gets a 404.

A remote specification (starting `https://…`) is accepted by both shortcodes,
but that is a network dependency, and it exposes the reader's metadata to that
host. Intranet deployments and sites with a CSP should use a same-origin
specification. Only `http` and `https` are accepted: any other scheme, a
protocol-relative `//host`, or an empty value warns and the shortcode renders
nothing.

The examples below use the real `/openapi/docs-demo.yaml`, a demonstration
cluster-management API with no reachable server behind it.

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

Path resolution has three branches, in order: anything starting with `http` is
a remote URL; a file of that name found in the content directory yields
`baseURL + page directory + filename`; otherwise it is `baseURL + the path as
written`. So a `redoc` path must not begin with a slash — `/openapi/…` would
produce a doubled slash such as `https://example.com//openapi/…`. Unlike
`swagger`, it generates an absolute URL based on `baseURL`.

The theme pins five attributes — `hide-hostname`, `hide-logo`,
`suppress-warnings`, `lazy-rendering`, `native-scrollbars` — and hides the
Redocly brand mark with CSS. Redoc's remaining attributes are not exposed to
authors; a site that needs them overrides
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
defaults to `[docs, book, blog, swagger]`, and a site that overrides the list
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
| RSS | The summary contains the Markdown link as text. |

Describe important endpoints in the page text. Put anything feed readers need before the `<!--more-->` summary divider.

## Limits {#limits}

- Both components derive their container ID from the page address and the shortcode's ordinal, so several on one page never collide.
- The two can coexist on one page, but the page becomes long and its HTML output loads both runtimes. Pick one for a production site.
- Neither interface is fully accessible, and both come from upstream distributions the theme does not rewrite. Swagger UI's markup has axe WCAG AA violations (`select-name`, `scrollable-region-focusable`); Redoc's operation descriptions fail AA colour contrast. This site excludes `.td-swagger-ui` and `.td-redoc` from its zero-violation gate for that reason — a site with such a gate has to do the same, and should say so rather than assume either widget passes.
- `redoc` accepts no attribute parameter: a second positional argument warns and the shortcode renders nothing.
- A `redoc` path must not start with `/`, or the URL gains a doubled slash.
- The specification must be fetchable by the browser: put it in `static/` and confirm the file exists under `public/` after a build.
- There is no mock server: Swagger UI's "Try it out" makes a real request to whatever `servers` names, and the address in the sample specification is not reachable.

## Verify {#verify}

1. The build is warning-free: `hugo --printPathWarnings`.
2. The specification really was published: `ls public/openapi/docs-demo.yaml`, or open `http://localhost:1313/openapi/docs-demo.yaml`.
3. Endpoints expand on the page and their schemas appear; the browser console shows no 404 and no cross-origin error.
4. Disconnect from the external network while keeping the local preview server reachable, then reload: local runtimes and a same-origin specification should still appear.

## Related {#related}

- [Writing pages](/docs/write/pages/) — page front matter and body basics
- [Layouts and page types](/docs/customize/layout/) — `shell_types`, page width and the sidebar
- [AI-agent support](/docs/customize/agents/) — why a component that is interactive only in HTML needs prose beside it
- [Code Blocks](/docs/components/code/) — the lighter alternative of request / response examples instead of a whole UI

## Open a spec without the online validator {#edition-example}

Open the Swagger view and inspect the browser’s network log. OINK explicitly disables Swagger UI’s online validator, including on a public hostname. The address supplied for the specification still needs to be readable by the browser.

```js
validatorUrl: null
```

OINK {{< param version >}} · [Source manuscript](https://github.com/pgsty/oink.pgsty.com/blob/{{< param manuscript >}}/content/docs/write/openapi.md)
