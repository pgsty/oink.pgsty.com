---
title: Operations
linkTitle: Operations
description: Take a finished site from your machine to a live address and keep it running there.
weight: 60
icon: fa-solid fa-screwdriver-wrench
search_keywords: [operations, deploy, publish, preview, upgrade, troubleshooting, maintenance]
cascade:
  categories: [Operations]
# The body's task map links every child page; the generated card list
# would repeat it. The Markdown output still lists the children.
no_list: true
---

Once the content is written, this section gets it online and keeps it there:
previewing changes on your machine, building and hosting the output, adding
comments and analytics, upgrading the theme, and finding out why a build or a
page went wrong.

## Find it by task {#where-to-go}

| I want to… | Read |
| --- | --- |
| See my changes as I write | [Local preview](/docs/admin/preview/) |
| Build the `public/` directory I deploy | [Local preview](/docs/admin/preview/#production-build) |
| Publish to GitHub Pages, Cloudflare Pages, Netlify or my own server | [Deploy](/docs/admin/deploy/) |
| Serve the site under a subpath such as `example.com/docs/` | [Deploy](/docs/admin/deploy/#baseurl) |
| Keep preview deployments out of search engines | [Deploy](/docs/admin/deploy/#preview-builds) |
| Let readers comment at the end of a page | [Comments](/docs/admin/comments/) |
| Count visits with Google Analytics, Plausible or another service | [Analytics and SEO](/docs/admin/analytics/) |
| Check that search engines index the site correctly | [Analytics and SEO](/docs/admin/analytics/#indexing) |
| Upgrade OINK, or migrate from Docsy or OINK 0.4 | [Upgrade](/docs/admin/upgrade/) |
| Fix a build error, empty search results or a 404 | [Troubleshooting](/docs/admin/troubleshooting/) |

OINK {{< param version >}} · [Source manuscript](https://github.com/pgsty/oink.pgsty.com/blob/{{< param manuscript >}}/content/docs/admin/_index.md)
