---
title: Contributing to OINK
linkTitle: Contributing
description: Where to report bugs and contribute theme changes, documentation, translations, and regression tests for OINK 1.4.0.
weight: 40
icon: fa-solid fa-code-pull-request
search_keywords: [contributing, contributors, pull request, bug report, translation, OINK 1.4.0]
---

Corrections, translations, bug reports, and focused pull requests are welcome.
OINK **v1.4.0** is the current theme release. Its
[release notes](/blog/release/1.4.0/) describe the new readers, local rendering,
search improvements, presentation variants, and reading repairs.

## Where to contribute {#where-to-contribute}

| Change | Repository |
| --- | --- |
| Templates, styles, browser runtimes, defaults, and focused theme checkers | [pgsty/oink](https://github.com/pgsty/oink) |
| Documentation, translations, examples, integration tests, and browser regression coverage | [pgsty/oink.pgsty.com](https://github.com/pgsty/oink.pgsty.com) |
| Optional CLI commands and native site checks | [pgsty/oink-cli](https://github.com/pgsty/oink-cli) |

Report a problem in the repository that owns the affected behavior. The CLI
has its own version and release cycle, and ordinary Hugo sites do not need it.

## Report a reproducible problem {#report-a-problem}

Include the OINK version, `hugo version`, Go version for module builds, relevant
configuration, and a minimal content example. For display problems, include the
page, viewport width, browser, visual preset, and light/dark setting. Describe
what you expected and what happened. Remove credentials and private content
from reports and reproductions.

## Build and check {#build-and-check}

The maintained baseline is **OINK v1.4.0**, **Hugo Extended 0.168.0**, and
**Go 1.27.3**; the module's Go minimum is 1.27.3. Hugo uses its built-in LibSass.
Ordinary site builds require no external Sass compiler, Node.js, or npm.

Never enable `--panicOnWarning` or `HUGO_PANICONWARNING`. Keep warnings visible
and review them; the upstream LibSass deprecation warning is accepted.
Development and CI use the pinned Hugo baseline, without a legacy-version matrix.

For theme work, clone the theme and this site as siblings. Read each
repository's `AGENTS.md`, this site's `TRANSLATION.md`, and the relevant
[Design contract](/docs/design/). This site's regression tests need Node >= 24
and npm >= 11.16.0:

```sh
npm ci
make check
make browser
```

Run the smallest owning checker first. `make check` runs the non-browser suite
against the sibling theme; use `make browser` for changed rendering or
interaction. Review affected English and Chinese pages at desktop and mobile
widths in light and dark mode. The
[repository README](https://github.com/pgsty/oink.pgsty.com#local-development)
also explains how to verify the published pin separately.

## Prepare a pull request {#prepare-a-pull-request}

Keep a pull request to one change, and describe the problem, the resulting
behavior and how you validated it. Update English and Chinese pages together
and keep their heading IDs, because other pages and the theme's warnings link
to them. A change to public theme behavior ships with its implementation, the
checker that covers it, and both language versions of the affected Design
contract; new design proposals go in the bilingual
[Design proposals](/docs/design/proposals/) section.

Commit only source and reviewed test expectations. Generated output, caches,
binaries and filesystem module replacements stay out of Git, and in a shared
worktree, other people's unrelated changes stay as they are. Leave historical
release notes and dated research as written, because they record the evidence
of their time.

## Credit and licences {#credit-and-licenses}

The [acknowledgements](/docs/about/license/#community-contributors) link
community fixes to their authors and pull requests. The
[1.3.1 notes](/release/1.3.1/#thanks) record the recent reading repairs;
1.4.0 keeps those fixes and the Hugo-only build restored in 1.3.2.

Theme code and site tooling use Apache-2.0; original documentation uses
CC BY 4.0. Retain third-party licence and notice files. See
[License and acknowledgements](/docs/about/license/) for the full scope.

OINK {{< param version >}} · [Source manuscript](https://github.com/pgsty/oink.pgsty.com/blob/{{< param manuscript >}}/content/docs/about/contributing.md)
