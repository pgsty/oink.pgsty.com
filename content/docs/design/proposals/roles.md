---
title: "Roles: audience spaces, role switching and version comparison"
linkTitle: Roles
description: Draft PRD for native Hugo roles in OINK. A role becomes an audience space with its own shape of languages and versions, a role switcher on C, role-aware links and configuration, confined outputs for protected spaces, and a Duo View that V opens on another version of the same page.
weight: 33
icon: fa-solid fa-layer-group
search_keywords: [role, roles, audience, edition, space, internal docs, spec, access control, sites matrix, Rotate, Duo View, version comparison, keyboard, PRD]
design_kind: proposal
design_status: draft
proposal_date: 2026-12-03
---

> [!WARNING] Draft, 2026-12-03
> This proposal describes behavior that does not exist. It is not a
> configuration reference. Current behavior is defined by the
> [Shell](/docs/design/shell/) and [Architecture](/docs/design/architecture/)
> contracts.

| Record | Value |
| --- | --- |
| Status | Draft PRD, 2026-12-03; its open decisions are settled; not accepted and not implemented |
| Owner | OINK maintainers |
| Owner decisions so far | `C` switches roles and `\` keeps opening commands; `V` opens Duo View on another version instead of cycling versions; one reader serves both keys. All nine [open decisions](#open-decisions) settled as proposed ([decision log](#decision-log)) |
| Baseline | Hugo 0.171.0 (roles since 0.153.0); theme `main` at `41294f5` |
| New public API | `params.ui.roles`, `params.ui.role_menu`; a `roles` filter on configured menu entries, palette commands, page context links and `params.versions` entries; actions `switch_role` and `compare_versions`; link state `role`; shortcut rows `role` and `duo-version` |
| Changed public behavior | `C` and `V` bindings; Duo View targets and pane headings; where a non-default role publishes its search index; robots for roles with `index: false` |
| Affected contracts | [Shell · keyboard](/docs/design/shell/#keyboard-shortcuts), [Shell · translation comparison](/docs/design/shell/#translation-comparison), [Shell · version menus](/docs/design/shell/#archived-banner), [Architecture · outputs](/docs/design/architecture/#outputs-and-runtime), [Architecture · version links](/docs/design/architecture/#version-links), the [document comparison decision](/docs/design/decisions/document-comparison/), the configuration reference and generated schemas, all 32 locales |
| Related | [Gap review 2026-12-02](/docs/design/research/2026-12-02-gap-review/#hugo) lists roles as an unused Hugo capability. The Spec boards draft (`spec-boards`) describes content an internal role could hold |

## Summary {#summary}

A Hugo role is a third site dimension beside language and version. It is meant
for audiences: the same project builds a public manual and, under `/spec/`, an
internal one. Hugo gives a role a name, a weight and an output prefix, nothing
else. It has no access control, no label, no per-role configuration, and it
builds every combination of language, version and role whether or not the
combination has content.

This proposal makes roles usable in OINK without a new configuration authority:

1. **Content defines each role's shape.** A role has the languages and versions
   its mounted content has. Combinations without content are *empty sites*;
   OINK never offers them as targets and renders their home as a redirect.
2. **Roles get a reader interface.** `params.ui.roles` gives each role a label,
   an icon, whether other roles list it, and whether search engines index it.
   A role menu sits before the version menu, and `C` cycles roles.
3. **Links and site configuration understand roles.** A non-default role falls
   back to the default role's pages; menus, palette commands, page links and
   external versions can be limited to roles.
4. **Protected roles stay inside their prefix.** Everything OINK generates for a
   role is published under that role's directory, so one server rule can
   protect it. A build that must not contain a role omits it through a Hugo
   environment.
5. **`V` opens Duo View on another version.** The reader that `B` opens on a
   translation gains a version axis. The right pane offers linked version and
   language menus over the page's published counterparts.

## Background and evidence {#background}

### What Hugo does {#hugo-behavior}

The rows below were observed with scratch builds on Hugo 0.171.0 on
2026-12-03, unless they cite documentation.

| Behavior | Observation |
| --- | --- |
| Configuration | `roles` takes a `weight` per role; `defaultContentRole` and `defaultContentRoleInSubdir` choose the default and its directory. `Site.Role` has only `Name` and `IsDefault` ([roles](https://gohugo.io/configuration/roles/), [Site.Role](https://gohugo.io/methods/site/role/)) |
| Access control | None. Hugo's author expects authentication outside Hugo, by directory ([PR #13679](https://github.com/gohugoio/hugo/pull/13679)) |
| Output paths | `/<role>/<version>/<language>/`; default values take no directory unless their `…InSubdir` option is set |
| Assignment | A mount's or a page's `sites.matrix` chooses roles, versions and languages; `_role_<name>_` in a file name since 0.161.0. Content without `sites` belongs to the default role only |
| Dimensions | Independent. A mount can give a role one language and one version while the default role has several of each |
| Full matrix | Every combination is a site. Two roles, three versions and two languages make twelve sites; a role whose content is Chinese-only still gets a home page and taxonomy pages in every other cell |
| `Rotate "role"` | Returns the existing peers of a page in other roles with the same language and version |
| `sites.complements` | Lends pages to another site's lists only. `GetPage` returns nil and `relref` fails with `REF_NOT_FOUND` in the borrowing site |
| Configured menus | Apply to every role of a language. A `sites` key on a menu entry is ignored. Front matter menu entries belong to the page's own role |
| `static/` | Published at the root for every build, also through a mount whose `sites.matrix` names a role, and also in a segment build that excludes that role |
| Global resources | `resources.Get` and `resources.FromString` publish at the root unless their path starts with the site's directory, which works |
| Segments | `--renderSegments` writes only the selected sites, but `hugo.Sites` and `Rotate` still return the excluded ones. A segment with only `excludes` renders nothing |
| Environments | Configuration layered with `--config a.yaml,b.yaml` or `config/<environment>/` can add a role and its mounts; the other build never knows the role. Mount lists replace, they do not merge |
| Sitemaps | Each site writes its own; the root sitemap index lists only the default role and version |
| Aliases, 404 | Published inside the role's directory |
| Templates | `single._role_staff_.html` applies only to that role |

### What OINK does today {#current-oink}

The theme is role-isolated internally: cache keys, the site index, link
resolution, NAVJSON and LLMS peers all include the role, and
`bin/check-version-links.py` builds two complete roles. It has no reader
interface for roles. Building the version fixture with an added `spec` role
whose content is Chinese-only showed these defects:

| Area | Observed |
| --- | --- |
| Empty sites | The `spec` role counted as natively versioned. Its version menu offered `v4.1` and `v3.2` home pages and the external `v2.7` archive; its language menu offered the empty English home |
| Search | Every `spec` site published `offline-search-index.spec.*.json` at the root, outside `/spec/`, including five indexes for empty sites |
| Links | A `spec` page linking to the public `/docs/install/` was marked `missing` and warned |
| Configuration | The site menu, palette commands and the `params.versions` archive appeared in `spec`; every menu and command target warned |
| Interface | No role menu, no shortcut, no palette action, no way to tell a reader which space they are in |

Duo View pairs only translations of the same version.
`compare/targets.html` reads `.Translations`; the
[accepted decision](/docs/design/decisions/document-comparison/) excluded
cross-version comparison from its first release. `V` cycles
`switch_version` options, and the version menus already offer the same
choice.

## Goals and non-goals {#goals}

Goals:

- a project can hold a versioned, multilingual public manual and an
  unversioned, single-language internal space in one build;
- each role's languages and versions follow from its content, with no
  declaration of its shape;
- readers can see and change their role, by menu, palette and `C`;
- a page in one role can link to another role's pages without warnings;
- everything OINK generates for a role can be protected by one rule on its
  prefix, and a public build can omit a role completely;
- readers compare a page with the same page in another version, side by side.

Non-goals:

- authentication, authorization or encryption; OINK stays a static theme;
- per-role site titles, logos, presets or parameter files; roles share the
  site's configuration except for the keys listed under
  [scoped configuration](#scoped-configuration);
- search across roles, and comparing a page with another role's page;
- text diffs, changed-paragraph highlighting or row locking between versions;
- Hugo `sites.complements`; it lends pages to lists only and breaks links;
- changing how Hugo assigns content to roles.

## Model {#model}

- **Role**: an audience space.
- **Site**: one cell of the matrix, that is, a role, a version and a language.
- **Empty site**: a site of a non-default role in which no page comes from a
  content file of that site. The default role keeps today's behavior, because
  a language whose home is built only from Landing data has no content file
  either, and it must keep its place in the menus.

The theme derives every role's shape from its non-empty sites:

- **Versioned**: the role has non-empty sites in more than one version;
- **Languages**: the role's languages are those of its non-empty sites;
- **Entry**: the role's first non-empty site in Hugo's order that publishes an
  HTML home; the entry in a given language is the first such site in that
  language.

For the example in this proposal:

| Role | Non-empty sites | Versioned | Entry |
| --- | --- | --- | --- |
| `public` (default) | `v4.2`, `v4.1`, `v3.2` × `en`, `zh` | Yes | `/` |
| `spec` | `v4.2` × `zh` | No | `/spec/zh/` |

The model adds no Hugo configuration. A role that later gains English content
gains an English site, and its menus change with it.

## Proposed behavior {#design}

### Configuration {#configuration}

```yaml
defaultContentRole: public
roles:
  public: {weight: 1}
  spec: {weight: 2}
params:
  ui:
    role_menu: Space            # optional; the localized default otherwise
    roles:
      public:
        label: Documentation
      spec:
        label: Internal spec
        icon: fa-solid fa-lock
        listed: false
        index: false
```

| Key | Type, default | Meaning |
| --- | --- | --- |
| `params.ui.role_menu` | string, localized `ui_role` ("Space", "空间") | Accessible name of the role menu and the shortcut row |
| `params.ui.roles.<role>.label` | string, the role name | Text of the role in menus and the palette |
| `params.ui.roles.<role>.icon` | Font Awesome class pair, none | Icon before the label |
| `params.ui.roles.<role>.listed` | boolean, `true` | Whether other roles offer this role. Its own pages always offer the listed roles, so a reader can leave |
| `params.ui.roles.<role>.index` | boolean, `true` | `false` writes `noindex, nofollow` on the role's HTML |

A language overrides `label` and `role_menu` in its own `params.ui`, as for
other interface text. An entry for an undefined role, a non-string label, an
invalid icon or a non-boolean switch warns once and uses the default. A role
needs no entry.

### Empty sites {#empty-sites}

- Empty sites are never targets of the language, version or role menus, the
  palette, `X`, `C`, Duo View, `hreflang` alternates or LLMS peers, and they do
  not count toward a role's versions.
- An empty site publishes no search index.
- The home page of an empty site renders a redirect to the role's entry in the
  same language, or else to the role's entry, with a canonical link and
  `noindex`. It reuses the `version_home` redirect page. A reader who types
  `/spec/` lands on `/spec/zh/`.
- Other pages that Hugo renders in an empty site, such as taxonomy lists, carry
  `noindex`. The [worked example](#example) removes them with `cascade`.

### Role switching {#role-switching}

A new `content/role-targets.html` returns one ordered list per page, in Hugo's
role order, for the navbar, the footer line, the palette and `C`. For each role
other than the current one it chooses the first of:

1. the same page in that role, from `.Rotate "role"`, if it publishes HTML;
2. that role's home in the same language and version, if the site is not empty;
3. that role's entry in the same language;
4. that role's entry.

Entries from steps 2–4 carry `data-td-role-home`, like version home fallbacks.
A role with `listed: false` appears only on its own pages. A role with no
non-empty site never appears.

- **Menu.** `navbar-role-selector.html` renders the list before the version
  menu in the navbar, the mobile drawer and the footer line, in the order role,
  version, language. It renders only with at least one target besides the
  current role. The trigger shows the current role's icon and label.
- **Indicator.** On a non-default role the trigger is the one indicator that
  the reader is in another space. It uses the preset's signal accent; there is
  no second banner.
- **Palette.** `switch_role` is a palette choice action, like
  `switch_version`, available with at least one target. Site commands may
  reference it.
- **Keyboard.** `C` moves to the next non-active target, wrapping, as `X` does
  for languages.

### Links across roles {#links}

`content/site-link.html` gains one fallback and one explicit form:

- **Fallback.** In a non-default role, a site-root path that resolves to no
  page tries the default role in the same language and version, then the
  default role's default version in that language. A hit gets the new state
  `role` and `data-td-link="role"`, and does not warn. The default role never
  falls back into another role, and two non-default roles never fall back into
  each other.
- **Explicit role.** When a site-root path matches no page and its first
  segment names a role, the rest resolves in that role, with the existing
  version and language segments. `/spec/design/storage/` from a public page
  reaches the internal page. A real page at that path always wins.
- **Leak warning.** An explicit link from a listed role into a role with
  `listed: false` resolves and warns once, naming the source file.

Missing-link diagnostics already name the role when it is not the default.

### Scoped configuration {#scoped-configuration}

Hugo applies site parameters and configured menus to every role. With the
fallback above, a non-default role resolves the default role's targets instead
of warning. To limit an entry to roles, these lists accept a `roles` list of
role names:

| Entry | Where `roles` goes |
| --- | --- |
| Configured menu entry | `params: {roles: [public]}`, because Hugo menu entries accept only `params` for theme data |
| `params.ui.command_palette.commands[]` | `roles: [public]` |
| `params.ui.page_context_menu.links[]` | `roles: [public]` |
| `params.versions[]` | `roles: [public]` |

An entry without `roles` applies to every role, except `params.versions`
entries: without `roles`, they apply to versioned roles, and to every role when
the project defines a single version. An unknown role name warns once and is
ignored. Menus that a role's own pages declare in front matter need no filter.

### Outputs and confinement {#outputs}

- **Search.** A non-default role publishes its search index and body files under
  its site directory, for example `/spec/zh/`, keeping the existing key in the
  file name. The default role keeps today's root file names.
- **Generated chunks.** Theme chunks under `js/chunks/` must not vary by role.
  A chunk whose bytes would vary includes the role in its target, under the
  existing identity rule.
- **Robots.** `index: false` writes `noindex, nofollow` on the role's HTML
  pages. Hugo's root sitemap index already omits non-default roles; the
  [example](#example) empties the role's own sitemaps through `cascade`.
- **Agent outputs.** `llms.txt`, `llms-full.txt`, Markdown and NAVJSON stay
  within their role, as today. No role lists another role.
- **Author files.** `static/` files and global `assets` that role content
  processes are published at the root by Hugo. Files that must stay inside a
  protected role belong in that role's page bundles. The guide says so, and the
  checker below proves the theme's own files stay inside the prefix.

### Duo View by version {#duo-versions}

The reader keeps one dialog, one runtime and `params.ui.compare` as its switch.
Its targets become every published counterpart of the page in the same role:

- `compare/targets.html` collects the translations of every version peer
  (`.Rotate "version"`, then `.AllTranslations`) and the version peers of every
  translation. Both walks are needed: `v4.1 · English` is reachable from
  `v4.2 · 中文` through `v4.2 · English` even when `v4.1 · 中文` does not exist.
  A target is a published HTML page on the same origin, in a language with
  comparison enabled, in a non-empty site, other than the current page. Version
  home fallbacks and `params.versions` archives are never targets; they stay in
  the version menus.
- Each target carries its version name and whether that version is the default,
  beside today's language code, label and direction. Targets follow Hugo's
  version order, then language order.

Opening:

| Trigger | Right pane |
| --- | --- |
| `B`, `compare_translations` | Same version, another language: the remembered language, else the first (today's rule) |
| `V`, `compare_versions` | Same language, another version: the remembered version, else the default version when reading an older one, else the version after the current one. With no same-language counterpart, the first language of that version |
| The entry button | The `B` choice when a translation exists, else the `V` choice |

`B` is available when the current version has a translation; `V` when another
version has the page. The palette lists each action only when it is available,
and the shortcut help dims the rows the same way.

Headings and menus:

- The left heading shows the current page as `v4.2 · 中文`, dropping the part
  that no target varies.
- The right heading holds a version menu and a language menu. The version menu
  lists versions with at least one target; the language menu lists the
  languages of the selected version. Choosing a version keeps the selected
  language when that version has it, else the left page's language, else its
  first language. A dimension with one value shows as plain text, never as a
  one-option menu. A monolingual manual therefore shows only the version menu,
  and a single-version site looks as it does today.
- Below 900 CSS pixels both menus become icon-only triggers in the switcher row
  (`fa-code-branch`, `fa-language`), and the pane buttons read like the
  headings.
- The history entry, reload restore and the remembered preference store the
  version beside the language. A stored preference without a version still
  reads.
- Inside the reader, `B` and `V` close it, as `B` does today. The menus change
  the target.

Synchronized scrolling is unchanged. Versions often differ in headings, so the
existing partial-match and progress notes will appear more often; that is their
purpose.

### Keyboard map {#keyboard}

| Group | Today | Proposed |
| --- | --- | --- |
| Navigation | … `x` language, `r` section, `v` version, `h` history, `g` home | … `x` language, `c` role, `r` section, `h` history, `g` home |
| Actions | `/` and `f` search, `\` and `c` commands, … | `/` and `f` search, `\` commands, … |
| View | `b` Duo View, `z` Zen Mode, … | `b` Duo View (translation), `v` Duo View (version), `z` Zen Mode, … |

The sheet keeps three groups and grows from twenty-nine to thirty rows (ten,
nine and eleven). Row `version` becomes `role`; row `duo-version` follows
`duo`. `X`, `C` and `V` sit side by side for language, role and version. The
retired bindings join the contract's list: `v` as version cycling and `c` as
commands. The navbar and footer version menus and `switch_version` keep version
switching.

### Accessibility, localization and print {#accessibility}

- The role menu reuses the version menu's button, list, focus and Escape
  behavior and its forced-colors and RTL rules.
- The reader's two menus are separate labelled buttons with list semantics, in
  reading order version then language. A one-value dimension is text, not a
  disabled control.
- New strings in all 32 locales: `ui_role`, `ui_shortcut_role`,
  `ui_shortcut_compare_versions`, `ui_compare_version_select`, and the
  redirect page's link text if it needs more than the target title.
- Print, Markdown, LLMS and RSS render no role or comparison controls.

## Publishing an internal role {#publishing}

Roles are not access control. A deployment chooses one of two patterns.

**Publish behind authentication.** Build every role and protect the prefix in
the server or CDN, for example an nginx `location /spec/` with authentication,
or an access policy on that path. After this proposal everything OINK writes
for `spec` lies under `/spec/`: pages, page resources, aliases, the role's 404
page, sitemaps, Markdown, LLMS, NAVJSON, Print and the search index. Theme CSS,
fonts and scripts stay at the root and contain no role content. A public page
links to the role only when the role is listed.

**Omit it from the public build.** Put the role and its mounts in an
environment, so the public build has no such role:

```text
config/_default/hugo.yaml     public role, versions and languages
config/internal/hugo.yaml     roles, the spec mount, the full mount list again
```

`hugo --environment internal` builds both roles; `hugo` builds the public site
alone. Mount lists replace one another, so the internal file repeats every
mount. Segments are not a way to omit a role: the excluded role still exists in
templates, so a switcher would link to pages that were not written. They remain
useful for previewing part of a project.

## Worked example {#example}

A public manual in English and Chinese with three versions, and an internal
specification in Chinese only:

```yaml
defaultContentLanguage: en
defaultContentVersion: v4.2
defaultContentRole: public
languages: {en: {weight: 1}, zh: {weight: 2}}
versions: {v4.2: {weight: 1}, v4.1: {weight: 2}, v3.2: {weight: 3}}
roles: {public: {weight: 1}, spec: {weight: 2}}
module:
  mounts:
    - {source: content/latest, target: content, sites: {matrix: {versions: [v4.2]}}}
    - {source: content/archive, target: content, sites: {matrix: {versions: ['v3.*', v4.1]}}}
    - {source: spec, target: content, sites: {matrix: {roles: [spec], languages: [zh], versions: [v4.2]}}}
cascade:
  - target: {sites: {matrix: {roles: [spec], languages: ['**', '! zh']}}}
    build: {render: never, list: never}
  - target: {sites: {matrix: {roles: [spec], versions: ['**', '! v4.2']}}}
    build: {render: never, list: never}
  - target: {sites: {matrix: {roles: [spec]}}}
    sitemap: {disable: true}
params:
  ui:
    compare: true
    roles:
      spec: {label: 内部规格, icon: fa-solid fa-lock, listed: false, index: false}
```

The cascade removes the empty `spec` sites entirely; without it, OINK still
excludes them from every menu and turns their homes into redirects. A file in
`spec/` needs no language suffix; it is Chinese because the mount says so. Its
links to `/docs/install/` reach the public Chinese page of the same version. The
public pages show no role menu, because `spec` is unlisted. The internal pages
show `内部规格 ▾`, whose menu leads back to the public manual.

## Compatibility and migration {#compatibility}

- **Keys.** `V` stops cycling versions and `C` stops opening the palette in
  command mode. Readers keep `\`, the version menus and the palette's version
  action. On a standalone home page `F` still moves to the search route; the
  command-mode resume that `C` offered there is retired.
- **Duo View.** Sites with `params.ui.compare: true` and native versions gain
  version targets. Sites without native versions see no change.
- **Existing role sites.** Sites that already define roles gain a role menu when
  a page has a target in another listed role, and their non-default role's
  search files move under the role directory. Neither was a documented
  contract.
- **Site-owned bundles.** pgsty.com publishes `keyboard-nav.js` alone in its
  corporate layout. Its `C` will look for `switch_role` and do nothing; its own
  help text must not list `C` for commands.
- **pigsty-doc.** Its five native versions gain `V` only with
  `params.ui.compare: true`.
- **Content.** No content or front matter changes. The migration toolkit is not
  involved.

## Implementation plan {#implementation}

Stages land in order. Each stage updates its contracts, both languages, and its
owning checkers in the same delivery.

**Stage 1. Site model.** Empty sites, role shape, role configuration.

| File | Change |
| --- | --- |
| `layouts/_partials/content/site-index.html` | Mark empty sites; exclude them from `all`, `languages`, `versions` |
| `layouts/_partials/content/role-index.html` (new) | One table per project: roles in Hugo order, their non-empty sites, entries, listed and index flags |
| `layouts/_partials/content/role-config.html` (new) | Resolve `params.ui.roles` and `role_menu` with warnings and fallbacks |
| `content/site-peers.html`, `content/version-identity.html`, `language-targets.html`, `content/version-targets.html` | Read the filtered index; scope `params.versions` by role |
| `compare/targets.html`, `seo-alternates.html`, `index.llms.txt` | Skip empty sites |
| `search/index-resources.html` | No index for an empty site |
| `baseof.html`, `baseof.landing.html`, `content/role-home.html` (new) | Redirect the home of an empty site |
| `head.html` | `noindex` for `index: false` and for empty sites |

**Stage 2. Duo View by version.**

| File | Change |
| --- | --- |
| `compare/targets.html` | Version × language targets with version metadata |
| `compare/scripts.html`, `compare/entry.html` | Current version, axes and both shortcuts in the reader configuration |
| `actions/context.html`, `actions/site-commands.html`, `assets/js/action-registry.js` | `compare_versions` action and allowlist entry |
| `assets/js/compare-targets.js` (new) | Pure target selection and menu filtering, concatenated into the reader chunk and unit-tested |
| `assets/js/document-compare.js`, `assets/js/compare-entry.js` | Axis on open, two linked menus, headings, narrow row, history and preference |
| `assets/css/td/document-compare.css` | Two menus in headings and in the switcher row |
| `assets/js/keyboard-nav.js`, `shell/keyboard-help.html` | `V` opens the version axis; `duo-version` row |
| `i18n/*.yaml` | Reader and shortcut strings |

**Stage 3. Role switching.**

| File | Change |
| --- | --- |
| `content/role-targets.html` (new) | Ordered role targets with fallbacks |
| `navbar-role-selector.html` (new), `navbar.html`, `shell/footer-line.html` | Role menu and indicator |
| `actions/context.html`, `actions/site-commands.html`, `assets/js/action-registry.js` | `switch_role` |
| `assets/js/keyboard-nav.js`, `shell/keyboard-help.html` | `C` cycles roles; `c` leaves the palette; `role` row replaces `version` |
| `assets/css/td/site-navbar.css` | Role trigger and indicator in every preset |
| `i18n/*.yaml`, generated schemas | `ui_role`, `ui_shortcut_role`; `params.ui.roles`, `role_menu` |

**Stage 4. Links and scoped configuration.**

| File | Change |
| --- | --- |
| `content/site-link.html`, `content/site-route.html`, `content/site-routes.html`, `content/missing-link.html` | `role` fallback state, explicit role segment, leak warning |
| Menu rendering in `navbar.html` and `shell/root-menu.html` | Filter configured entries by `params.roles` |
| `actions/site-commands.html`, page context link resolver | `roles` key on commands and links |
| `content/version-targets.html` | `roles` key on `params.versions` |
| Generated schemas | `roles` keys |

**Stage 5. Confinement and guides.**

| File | Change |
| --- | --- |
| `search/index-resources.html` | Publish a non-default role's index under its site directory |
| `scripts.html` | Assert that role-varying chunks carry the role |
| Site guides | New `customize/roles` guide with both publishing patterns; updates to `customize/versions`, `customize/keyboard`, `customize/config` |

## Verification {#verification}

| Checker | Coverage |
| --- | --- |
| `bin/check-version-links.py` | New spaces fixture: public `en`/`zh` × three versions, `spec` in `zh` × one version, with and without the cascade. Empty sites absent from every menu, peer list and `hreflang`; redirect homes; role targets and their fallbacks; `role` link state and explicit role links; scoped menus, commands, links and archives; search files under `/spec/`; `noindex`; every file referenced from a `spec` page lies under `/spec/` or is a theme asset |
| `bin/check-compare.py` | Versioned fixture: three versions × two languages with a missing translation, an archived version, an external archive and a home-only version. Exact targets, no home or archive targets, role boundary, axis availability, `compare_versions` |
| `bin/check-keyboard.py`, `bin/check-shell.py` | Thirty rows, the new `c`, `v` and `b` bindings, role menu order |
| `bin/check-actions.py`, `bin/check-palette.py` | `switch_role`, `compare_versions`, allowlist |
| `bin/check-params.py` | Every new key: valid shapes, warnings and fallbacks, and a negative test per key |
| `bin/check-search.py` | Index placement per role; none for empty sites |
| `bin/check-i18n.py`, `bin/generate-config-schema.py --check`, `bin/check-goldens.py` | New strings, schemas, help sheet and manifest goldens (`--update` only for these intended changes) |
| `tests/js/` | `keyboard-nav`, `action-registry`, new `compare-targets` tests |
| Site browser suites | `test:versions` (`V` opens the reader), `test:keyboard-nav` (`C`, `\`), `test:compare` (two menus, narrow layout, restore), a new roles suite on a spaces fixture |

Visual review covers the role menu and the reader headings in EN and ZH,
desktop and mobile, light and dark, and all six presets.

## Acceptance criteria {#acceptance}

1. The worked example builds without warnings. With the cascade, `spec`
   publishes only `/spec/zh/…`; without it, its empty sites appear in no menu,
   and `/spec/` redirects to `/spec/zh/`.
2. In `spec`, the version menu, the version banner and `V` are absent, and the
   language menu, `hreflang`, `X` and `B` offer no target.
3. Links from `spec` to public pages resolve with `data-td-link="role"` and no
   warning; public pages contain no `/spec/` URL when `spec` is unlisted.
4. Every file that OINK generates for `spec` lies under `/spec/`.
5. `hugo` with the default environment produces no `spec` file and no
   reference to it.
6. On a public `v4.2` Chinese page, `V` opens `v4.1 · 中文`, `B` opens
   `v4.2 · English`, and the right heading's two menus reach `v4.1 · English`.
   No home fallback or external archive is offered.
7. A single-version bilingual site and a monolingual multi-version site each
   show exactly one menu in the reader.
8. `C` cycles listed roles and returns from `spec` to the public page or home;
   with one role the `role` row is dimmed.
9. The focused theme checkers, `make -C ../oink.pgsty.com check` and the
   browser suites pass, and the visual review is recorded.

## Open decisions {#open-decisions}

None remain open. The owner settled all nine on 2026-12-03, each as proposed;
the rejected alternative follows each choice.

1. **Reader-facing name.** `ui_role` defaults to "Space" / "空间". Not "Role",
   which readers take for a permission, nor "Edition", which clashes with
   "version" in Chinese.
2. **Default for `listed`.** `true`; an internal space sets `listed: false`.
   Not `false`, which would make every public role declare itself.
3. **`B` and `V` inside the reader.** Both close it; the menus change the
   target. Not re-targeting along each key's axis.
4. **Switch for version comparison.** One `params.ui.compare`. Not a
   `{languages, versions}` map, and not version comparison on by default.
5. **`V` without a same-language counterpart.** Open the other version in its
   first language. Not dimming `V`.
6. **Empty-site homes.** Redirect to the role's entry. Not leaving `/spec/` to
   the server.
7. **Explicit role links.** A leading role segment. Not a separate marker, and
   not forbidding links into other roles.
8. **Leak warning.** Warn once on explicit links into unlisted roles. Not
   silence.
9. **Empty sites in the default role.** Keep today's behavior. Not extending
   the rule with Landing-data detection.

## Decision log {#decision-log}

- **2026-12-03 (owner):** Asked how Hugo roles work and whether one site can
  hold a public manual that is multilingual and versioned, with English as the
  default, and an internal spec that is Chinese-only and unversioned, protected
  by authentication on its prefix or left out of the public build, and not shown
  on the public home.
- **2026-12-03 (owner):** Chose `C` to cycle roles, since `\` already opens
  commands. Chose `V` to open Duo View on another version, finding version
  cycling of little use. Asked for a complete plan along the shared-reader
  direction, where one reader offers version and language menus.
- **2026-12-03:** Claude verified the Hugo behavior with scratch builds on
  0.171.0 and wrote this draft. The model, configuration keys, fallbacks,
  stages and open-decision proposals are agent recommendations, not owner
  decisions.
- **2026-12-03 (owner):** Settled the nine open decisions, each as proposed:
  the name "Space" / "空间", `listed` true by default, `B` and `V` close the
  reader, one `params.ui.compare` switch, `V` falls back to another language of
  the other version, empty-site homes redirect, explicit links take a leading
  role segment and warn into unlisted roles, and the default role keeps today's
  behavior for empty sites.
