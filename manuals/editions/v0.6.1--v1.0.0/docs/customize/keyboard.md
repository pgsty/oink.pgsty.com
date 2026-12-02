---
title: Keyboard navigation
linkTitle: Keyboard navigation
description: "Use single-key shortcuts and understand when typing disables them. Disable shortcuts for the site or individual pages."
weight: 80
search_keywords: [keyboard navigation, shortcuts, WASD, zen mode, keyboard_nav, accessibility, skip link]
aliases:
  - /docs/advanced/keyboard/
---

OINK's interactive pages have single-key shortcuts. WASD moves through the
sidebar tree. {{< kbd "J" >}} {{< kbd "K" >}} move between headings.
{{< kbd "Q" >}} {{< kbd "E" >}} open previous and next pages. Other shortcuts
switch the theme, language, and command palette. Shortcuts are on by default.
Typing disables every binding. You can disable shortcuts per site or per page.

Keyboard navigation keeps no separate state. Expansion and collapse use the
sidebar's arrow buttons. Section jumps use the right-hand outline. Language
and theme switching use command palette actions. Keyboard and mouse navigation
therefore use the same order.

## Sidebar {#sidebar}

| Key | Behaviour |
| --- | --- |
| {{< kbd "W" >}} {{< kbd "S" >}} {{< kbd "↑" >}} {{< kbd "↓" >}} | Move focus to the previous / next visible entry |
| {{< kbd "A" >}} {{< kbd "D" >}} {{< kbd "←" >}} {{< kbd "→" >}} | Collapse / expand a group; on a leaf, {{< kbd "A" >}} goes to the parent and {{< kbd "D" >}} does nothing |
| {{< kbd "Enter" >}} {{< kbd "Space" >}} {{< kbd "G" >}} | Open the focused page |
| {{< kbd "Esc" >}} | Leave the tree; focus returns to the body |

The four letter keys need no prior entry into the tree: with focus still in the
body, {{< kbd "S" >}} takes the current page's sidebar entry as its starting
point, moves down one and takes focus. The focused row is shaded a step darker
than the "current page" shading, so the two are distinguishable.

When the sidebar is in a drawer on a narrow screen, or collapsed on the desktop,
the first press of one of these keys opens it first. On a page with no sidebar
tree they are silent.

The arrow keys act on the tree **only after focus has entered the sidebar**; in
the body they keep native browser scrolling. In a right-to-left language
{{< kbd "←" >}} {{< kbd "→" >}} swap with the reading direction, while
{{< kbd "A" >}} {{< kbd "D" >}} always mean "collapse / expand".

## Reading {#reading}

| Key | Behaviour |
| --- | --- |
| {{< kbd "J" >}} {{< kbd "K" >}} | Jump to the next / previous section along the page outline |
| {{< kbd "N" >}} | Home page only: jump to the next top-level section (a mnemonic alias for {{< kbd "J" >}} there) |
| {{< kbd "Q" >}} {{< kbd "E" >}} | Previous / next page |
| {{< kbd "H" >}} | Focused reading: hide / restore the navigation shell |

{{< kbd "J" >}} {{< kbd "K" >}} use the same target sequence as the right-hand
outline. They reach the same location as an outline click. Each jump uses a
100 ms ease, regardless of distance. You can press again before the animation
finishes. If you have scrolled into a section, {{< kbd "K" >}} first returns
to its start. A second press opens the previous section. Without headings,
the keys perform a short scroll.

{{< kbd "Q" >}} {{< kbd "E" >}} follow the **sidebar tree's visible order**.
They do not sort by date. Section indexes are tree entries. At a blog section
boundary, the sequence is "last post of the previous section → next section's index →
first post of the next section". Collapsed branches are excluded. Paging and
focus use the same order. Without a sidebar tree, paging uses the page-end
pager. Without that pager, it uses `rel=prev/next` in `<head>`.

On the home page, {{< kbd "H" >}} hides only the navbar and footer. On a
documentation page, it also hides the left and right columns and floating
buttons. The tab session stores this state and restores it before the first
frame. Paging with {{< kbd "Q" >}} {{< kbd "E" >}} preserves it without flicker.
While the shell is hidden, WASD cannot focus the invisible sidebar.

## Search and commands {#search}

| Key | Behaviour |
| --- | --- |
| {{< kbd "F" >}} or {{< kbd "/" >}} | Open the command palette in full search mode |
| {{< kbd "C" >}} or the backslash key | Open the command palette in command-only mode |
| {{< kbd "⌘" "K" >}} or {{< kbd "Ctrl" "K" >}} | Open the palette; press again to close |

{{< kbd "/" >}} and backslash belong to search. They work when keyboard
navigation is off. Keyboard navigation adds {{< kbd "F" >}} {{< kbd "C" >}}
as aliases for the same palette. Backslash is difficult to use on some non-US
layouts. You can also type a `>` prefix in the palette to select command-only
mode. See [Command palette](/docs/customize/panel/) for its contents.

## Appearance, language and routing {#appearance}

| Key | Behaviour |
| --- | --- |
| {{< kbd "L" >}} {{< kbd "Y" >}} | Cycle the language (the two keys are equivalent) |
| {{< kbd "T" >}} | Toggle light and dark |
| {{< kbd "R" >}} | Cycle among same-origin top-level navbar entries |

These three shortcuts work on every interactive page, including pages outside
the documentation shell. {{< kbd "L" >}} does nothing on a single-language site.
{{< kbd "T" >}} does nothing if the light/dark menu is off. {{< kbd "R" >}}
does nothing if there is only one top-level entry. {{< kbd "R" >}} cycles only
same-origin top-level menu items. It excludes external links and navbar utility
controls.

## Keys deliberately left free {#reserved}

{{< kbd "?" >}} is reserved and unbound. The cheatsheet uses the question mark
button in the footer's bottom bar. It opens on hover, keyboard focus, or touch.
It lists only keys available on the current page. A single-language site
therefore has no language row.

{{< kbd "G" >}} {{< kbd "G" >}}, {{< kbd "Shift" "G" >}} and the digits are
likewise reserved, as possible future jump sequences.

## When shortcuts stand down {#stand-down}
Every binding is a bare single key, and all of them are disabled wherever they
could collide with typing or an overlay:

- Focus is in an input, textarea, select or `contenteditable` region;
- An input method is composing (a hard requirement on a Chinese site);
- A modifier is held: {{< kbd "⌘" "C" >}} is still copy, {{< kbd "Shift" "↓" >}} still belongs to the browser;
- The command palette or another dialog is open, and the keyboard belongs to that overlay.

The comment section lives in an iframe, where key events do not bubble to the
page, so no extra isolation is needed.

## Focus order and accessibility {#a11y}

- **Skip link**: the first {{< kbd "Tab" >}} after landing on a page reveals "skip to main content", stepping past the navbar and sidebar in one move.
- **Real focus**: navigating the tree moves actual DOM focus rather than a virtual cursor. A screen reader therefore announces the link name and the "current page" marker, {{< kbd "Enter" >}} is the link's native behaviour, and the Tab order is not rewritten.
- **High contrast**: the focused row's background drops out under `forced-colors` and degrades to a system highlight outline.
- **Reduced motion**: with `prefers-reduced-motion` on, section jumps and paging scroll become instant positioning rather than an ease.
- The key caps in the cheatsheet share their styling with the [Kbd](/docs/components/kbd/) component used in the body.

## Turning it off {#disable}

Site-wide:

```yaml {title="hugo.yml"}
params:
  ui:
    keyboard_nav: false
```

For one page (interaction-heavy demonstration pages often need this), or for a
whole section by cascade:

```yaml {title="content/docs/playground.md"}
---
title: Interactive playground
keyboard_nav: false
---
```

Use the YAML booleans `true` and `false`. A quoted `"false"` produces the warning `params.ui.keyboard_nav must be a boolean`, then the script template stops the build with `nil is not a command`. See [Configuration](/docs/customize/config/).

Turned off, the runtime never enters the JavaScript bundle rather than loading
and then checking. {{< kbd "/" >}}, backslash and {{< kbd "⌘" "K" >}} belong to
search and keep working; the arrows on the footer's collapsible link grid are
unaffected.

## Verify {#verify}

1. After a build, confirm the cheatsheet button is in the page:

   ```bash
   grep -c 'td-shell-keyboard__trigger' public/docs/customize/keyboard/index.html
   ```

   With keyboard navigation off and local search not enabled, the button is not
   generated at all.

2. Open a documentation page, leave the cursor in the body and press {{< kbd "S" >}} repeatedly: the sidebar should step down from the current page's entry while the body stays put.

3. Press {{< kbd "E" >}} several times and check the paging order matches the sidebar top to bottom; collapse a group and page again — the collapsed pages should be skipped.

4. Click into the search box and press {{< kbd "J" >}}: the page should **not** scroll, and the character should type normally. The same holds while typing with a Chinese input method.

5. Turn on "reduce motion" in the system and press {{< kbd "J" >}}: it should position instantly with no glide.

## Related {#related}

- [Command palette](/docs/customize/panel/) — the dialog {{< kbd "F" >}} {{< kbd "C" >}} open
- [Search](/docs/customize/search/) — where the palette's page results come from
- [Layouts and page types](/docs/customize/layout/) — which pages have a sidebar and outline, and so which keys apply
- [Kbd](/docs/components/kbd/) — writing key caps in your own documentation
- [Configuration](/docs/customize/config/) — the full definition of `ui.keyboard_nav`

OINK {{< param version >}} · [Source manuscript](https://github.com/pgsty/oink.pgsty.com/blob/{{< param manuscript >}}/content/docs/customize/keyboard.md)
