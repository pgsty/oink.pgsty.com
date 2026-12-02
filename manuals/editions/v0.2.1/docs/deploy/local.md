---
title: Serving your site locally
linkTitle: Local
weight: 10
icon: fa-solid fa-laptop-code
description: Preview content locally with Hugo's development server.
aliases: [/docs/deployment/local/]
---

Depending on your deployment choice you may want to serve your site locally
during development to preview content changes. To serve your site locally:

1. Ensure you have an up to date local copy of your site files cloned from your
   repo.

1. Ensure Hugo Extended and any source-fetch tools required by your chosen
   installation method are installed, as described in [Prerequisites and
   installation][prereq]. Node.js and PostCSS are not site-build prerequisites.
1. Run the `hugo server` command in your site root. By default your site will be
   available at <http://localhost:1313>.

Now that you're serving your site locally, Hugo will watch for changes to the
content and automatically refresh your site. If you have more than one local git
branch, when you switch between git branches the local website reflects the
files in the current branch.

[prereq]: /docs/tutorial/prerequisites/

OINK {{< param version >}} · [Source manuscript](https://github.com/pgsty/oink.pgsty.com/blob/{{< param manuscript >}}/content/docs/deploy/local.md)
