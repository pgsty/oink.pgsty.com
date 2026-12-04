---
title: Logos and Images
# date: 2017-01-05
description: Add and customize logos, icons, and images in your project.
cSpell:ignore: lookandfeel imgproc
---

## Add brand marks {#add-your-logo}

The header shows the site title alongside the logo. To replace the bundled mark, put your SVG in `assets/icons/logo.svg`, or set `params.logo` to another asset or public path.

```yaml
params:
  logo: icons/product.svg
```

For typography and dimensions, see [Look and feel][].

## Use icons {#use-icons}

Oink bundles Font Awesome Free and serves its fonts locally. Set a page's `icon`
in front matter to give the page and its navigation entry a stable visual cue:

```yaml
---
title: Deployment
icon: fa-solid fa-cloud-arrow-up
---
```

Use an icon available in the bundled free set. The exact vendored version is
recorded in the theme's [`VENDOR.json`][]. Menu-specific icon behavior is
covered in [Navigation and menus][].

## Add favicons {#add-your-favicons}

Oink does not impose a product favicon. Instead, it discovers conventionally
named files in the consumer site's `static/` directory and adds the matching
`<link>` elements to every page.

| File                       | Generated link                             |
| -------------------------- | ------------------------------------------ |
| `favicon.ico`              | `rel="icon"`                               |
| `favicon.svg`              | `rel="icon"` and `type="image/svg+xml"`    |
| `favicon-NxN.png`          | `rel="icon"`, PNG type, and `sizes="NxN"`  |
| `apple-touch-icon.png`     | `rel="apple-touch-icon"`                   |
| `apple-touch-icon-NxN.png` | `rel="apple-touch-icon"` and `sizes="NxN"` |

Square numbered variants are emitted in ascending size order. A practical
baseline is `favicon.ico`, `favicon.svg`, and `apple-touch-icon.png`.

For a web app manifest or other head metadata, add markup in
[`layouts/_partials/hooks/head-end.html`][]. To change discovery itself,
override [`layouts/_partials/favicons.html`][] and keep URLs subpath-safe with
`relURL`.

### Generate favicons {#generate-favicons}

Generate the files with a reviewed graphics workflow such as ImageMagick,
[favicon.io][], or [RealFaviconGenerator][]. Oink's production build does not
depend on Node.js or a favicon generator; Hugo only publishes the files already
present in `static/`.

## Add images {#add-images}

Put images beside a page when they belong to that page bundle. This keeps the
source and its media together and lets Hugo process the resource. Use regular
Markdown for simple images or the [`imgproc` shortcode][] when you need resize,
crop, or display options.

### Landing-page covers {#landing-pages}

The [`blocks/cover` shortcode][] selects the first page resource whose filename
contains `background`. For raster images, Oink creates responsive 1920x1080 and
960x540 variants. Use `image_anchor` to control the crop and `height` to choose
`auto`, `min`, `med`, `max`, or `full`:

```go-html-template
{{%/* blocks/cover
  title="Welcome to Oink"
  image_anchor="center"
  height="min"
*/%}}
Documentation that gets out of the way.
{{%/* /blocks/cover */%}}
```

### Static images {#other-pages}

Put files in `static/` when they must retain a fixed public path and do not need
Hugo image processing. Reference them with a root-relative URL, and verify that
the same URL works when the site is built with its production `baseURL`. See
[Adding static content][] for the trade-offs.

[Adding static content]: /docs/content/adding-content/#adding-static-content
[`blocks/cover` shortcode]: /docs/content/shortcodes/#blocks-cover
[favicon.io]: https://favicon.io/
[`imgproc` shortcode]: /docs/content/shortcodes/#imgproc
[`layouts/_partials/favicons.html`]:
  https://github.com/pgsty/oink/blob/v0.1.0/layouts/_partials/favicons.html
[`layouts/_partials/hooks/head-end.html`]:
  https://github.com/pgsty/oink/blob/v0.1.0/layouts/_partials/hooks/head-end.html
[Look and feel]: /docs/content/lookandfeel/#styling-your-project-logo-and-name
[Navigation and menus]: /docs/content/navigation/#adding-icons-to-the-side-nav
[RealFaviconGenerator]: https://realfavicongenerator.net/
[`VENDOR.json`]: https://github.com/pgsty/oink/blob/v0.1.0/VENDOR.json

OINK {{< param version >}} · [Source manuscript](https://github.com/pgsty/oink.pgsty.com/blob/{{< param manuscript >}}/content/docs/content/iconsimages.md)
