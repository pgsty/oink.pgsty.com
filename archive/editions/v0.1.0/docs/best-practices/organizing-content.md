---
title: Organizing Your Content
description: >
  Optional guidance and recommendations on how to organize your documentation
  site.
---

The [Docsy example site](https://example.docsy.dev/about/) groups its documentation by the tasks readers need to complete.

## Do I need to use this structure? {#do-i-need-to-use-this-structure}

Absolutely not! The site structure in the Example Site was created to meet the
needs of large docsets for large products with lots of features, potential
tasks, and reference elements. For a simpler docset (like this one!), it's fine
to just structure your docs around specific features that your users need to
know about. Even for larger documentation sets, you may find that the structure
isn't useful "as is", or that you don't need to use all the section types.

We do recommend that (as we've done here) you provide at least:

- An **Overview** of the product (either on the docs landing page or a separate
  Overview page) that tells the user why they should be interested in your
  project.
- A **Getting Started** page.
- Some **Examples**.

Add how-to guides for recurring tasks. To reuse this OINK manual’s structure, copy `content/docs/` from the [documentation site](https://github.com/pgsty/oink.pgsty.com/tree/d9b13d8809951786283af210451b4ae3f0eb6396/content/docs) into your own site. See [Adding content](/docs/content/adding-content/#organizing-your-documentation) for the directory layout.

## Why this structure? {#why-this-structure}

In the Docsy example, Getting Started and Examples give new readers a first task and something they can copy. Add a task guide when readers need a reusable procedure. Separate conceptual or reference sections become worthwhile as those subjects grow.

## Writing style guide {#writing-style-guide}

This guide and the example site just address how to organize your documentation
content into pages and sections. For some guidance on how to organize and write
the content in each page, we recommend the
[Google Developer Documentation Style Guide](https://developers.google.com/style/),
particularly the
[Style Guide Highlights](https://developers.google.com/style/highlights).

OINK {{< param version >}} · [Source manuscript](https://github.com/pgsty/oink.pgsty.com/blob/{{< param manuscript >}}/content/docs/best-practices/organizing-content.md)
