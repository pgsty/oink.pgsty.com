---
title: Print Support
description: Making it easier to print entire sections of documentation.
---

Individual documentation pages print well from most browsers as the layouts have
been styled to omit navigational chrome from the printed output.

On some sites, it can be useful to enable a "print entire section" feature (as
seen in this user guide). Selecting this option renders the entire current
top-level section (such as Content and Customization for this page) with all of
its child pages and sections in a format suited to printing, complete with a
table of contents for the section.

To enable this feature, add the "print" output format in your site's
`hugo.toml`/`hugo.yaml`/`hugo.json` file for the "section" type:

<!-- markdownlint-disable no-shortcut-ref-link -->
<!-- prettier-ignore-start -->
```toml {tab="hugo.toml" group="hugotoml-hugoyaml-hugojson" value="hugotoml"}
[outputs]
section = [ "HTML", "RSS", "print" ]
```

```yaml {tab="hugo.yaml" value="hugoyaml"}
outputs:
  section:
    - HTML
    - RSS
    - print
```

```json {tab="hugo.json" value="hugojson"}
{
  "outputs": {
    "section": [
      "HTML",
      "RSS",
      "print"
    ]
  }
}
```
<!-- prettier-ignore-end -->
<!-- markdownlint-enable no-shortcut-ref-link -->

The site should then show a "Print entire section" link in the right hand
navigation.

## Further Customization {#further-customization}

### Disabling the ToC {#disabling-the-toc}

To disable showing the table of contents in the printable view, set the
`disable_toc` param to `true`, either in the page front matter, or in
`hugo.toml`/`hugo.yaml`/`hugo.json`:

<!-- markdownlint-disable -->
<!-- prettier-ignore-start -->
```toml {tab="toml" group="toml-yaml-json" value="toml"}
+++
…
disable_toc = true
…
+++
```

```yaml {tab="yaml" value="yaml"}
---
…
disable_toc: true
…
---
```

```json {tab="json" value="json"}
{
  …,
  "disable_toc": true,
  …
}
```
<!-- prettier-ignore-end -->

<!-- prettier-ignore-start -->
```toml {tab="hugo.toml" group="hugotoml-hugoyaml-hugojson" value="hugotoml"}
[params.print]
disable_toc = true
```

```yaml {tab="hugo.yaml" value="hugoyaml"}
params:
  print:
    disable_toc: true
```

```json {tab="hugo.json" value="hugojson"}
{
  "params": {
    "print": {
      "disable_toc": true
    }
  }
}
```
<!-- prettier-ignore-end -->
<!-- markdownlint-restore -->

## Layout hooks {#layout-hooks}

A number of layout partials and hooks are defined that can be used to customize
the printed format. These can be found in `layouts/_partials/print`.

Hooks can be defined on a per-type basis. For example, you may want to customize
the layouts of heading for "blog" pages vs "docs". This can be achieved by
creating `layouts/_partials/print/page-heading-<type>.html` such as
`page-heading-blog.html`. It defaults to using the page title and description as
a heading.

Similarly, the formatting for each page can be customized by creating
`layouts/_partials/print/content-<type>.html`.

## Leave a page out of a printed section {#edition-example}

Set this front matter on a page that should remain readable online. Open its parent section’s print view. The aggregate skips the page in both the contents and the printed body.

```yaml
no_print: true
```

OINK {{< param version >}} · [Source manuscript](https://github.com/pgsty/oink.pgsty.com/blob/{{< param manuscript >}}/content/docs/content/print.md)
