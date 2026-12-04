---
title: "Language suggestion: offer this page's translation in the reader's language"
linkTitle: Language suggestion
description: Draft PRD. When the browser's preferred language differs from the page and this page has a translation in that language, the theme shows a dismissible suggestion at the top of the content, written in that language. No redirect, no network request, no cookie; once closed, the same language is not suggested again for 365 days.
weight: 34
icon: fa-solid fa-language
search_keywords: [language suggestion, language banner, browser language, navigator.languages, Accept-Language, auto redirect, hreflang, multilingual, i18n, banner, PRD]
design_kind: proposal
design_status: draft
proposal_date: 2026-12-04
---

> [!WARNING] Draft, 2026-12-04
> This proposal describes behavior that does not exist. It is not a
> configuration reference. Current behavior is defined by the
> [Shell](/docs/design/shell/) and [Architecture](/docs/design/architecture/)
> contracts.

| Record | Value |
| --- | --- |
| Status | Draft PRD, 2026-12-04; not accepted and not implemented |
| Owner | OINK maintainers |
| Owner decisions so far | None. The request comes from the owner's question of 2026-12-04, with Apple's region banner as the reference; every value below is a recommendation ([decision log](#decision-log)) |
| Baseline | Hugo 0.171.0; theme `main` (`d258cbe`) |
| New public API | `params.ui.language_suggest` (boolean) and the page key `language_suggest`; four interface strings; the browser storage key `td-language-suggest` |
| Runtime | One in-page decision script with the same bytes on every page; the storage writes live in the existing base script |
| Affected contracts | [Shell · authorities and navigation](/docs/design/shell/#authorities-and-navigation), [Architecture · outputs and runtime](/docs/design/architecture/#outputs-and-runtime), [Architecture · interface localization](/docs/design/architecture/#interface-localization), the configuration reference and generated schema, [Deployment · content security policy](/docs/admin/deploy/#csp), the [multilingual guide](/docs/customize/i18n/), all 32 locale files |
| Related | "Announcement" and "missing translation fallback" in [theme roadmap R1](/docs/design/proposals/theme-roadmap/#small-gaps); the [2026-12-02 gap review](/docs/design/research/2026-12-02-gap-review/) |

## Summary {#summary}

OINK can already take a reader to a translation: the language menu links each
page to its translations, and `hreflang` tells search engines which ones exist.
But the reader has to find the language menu. A Chinese reader who opens an
English page from a search result is not told that the page exists in Chinese.

This proposal adds a **language suggestion**, which does one thing:

1. **Condition.** The browser's preferred language is not the page's language,
   and this page has a translation in that language.
2. **Form.** At the top of the content, before the version notice, one sentence
   written **in that language**, with a link to the translation and a close
   button. It is there in the first frame, causes no layout shift, is not a
   dialog and does not take focus.
3. **Memory.** Once the reader closes it, the same language is not suggested
   again for 365 days. After the reader picks a language with any language
   control, that choice wins. If the reader does nothing, the suggestion keeps
   appearing on later pages that qualify.
4. **Limits.** No redirect, no network request, no cookie, no guess from the IP
   address. Single-language sites, pages without a translation, print and
   Markdown output carry nothing.

## Background and evidence {#background}

### OINK today {#current-oink}

- `language-targets.html` computes one target per language for each page. A
  real translation has `translated: true`; otherwise the target falls back to
  that language's home page. The language menu, the footer list, the `X` key
  and the command palette's `switch_language` all use this result.
- `seo-alternates.html` writes `<link rel="alternate" hreflang>` for real
  translations only.
- `version-banner.html` writes a `td-page-notice` at the start of the content in
  every HTML shell. It is the theme's only page-level notice slot.
- `<head>` already holds several inline boot scripts; the visual preset and
  color mode ones read `localStorage` before first paint.
- The page annotation's `translation_notice` names the authoritative language.
  It is static, author-written information and has nothing to do with the
  reader's preference.
- Nothing reacts to the reader's browser language. The dismissible site
  announcement listed in roadmap R1 is not implemented either; when it is, it
  will compete for the same slot.

### Industry practice {#industry}

Checked on 2026-12-04. "Live check" means opening the site's English page in
the built-in browser with `navigator.languages` set to `zh-CN, zh-Hans-SG,
en-SG`.

| Site | Signal | Form and copy language | After close or choice | How checked |
| --- | --- | --- | --- | --- |
| Apple | The country code in the `geo` cookie (written by the server, usually from the IP address) plus the first two letters of `navigator.language`. The page must carry an `hreflang` for that locale, different from `<html lang>` | A bar inserted at the start of `<body>` that pushes the whole page down. The copy comes from the target locale's configuration, so it is written in the target language, and asks the reader to choose a country or region. A drop-down, a Continue button, a close button | The `localStorage` key `ls-opt-out` counts closes; the live configuration opts out after one. The record is created at the first evaluation and expires after 30 days, counted from that first evaluation. Without `localStorage` the bar is not shown. Continue writes nothing | Read `localeswitcher.built.js` and the `zh_CN`, `ja_JP` and `en_US` configuration JSON |
| GitHub Docs | The `user_language` cookie; otherwise the first supported language in `navigator.language` and `navigator.languages`, comparing the first two letters only | English pages only. A notice bar at the top, written **in English**, saying the article is also available in a language whose name is the link | Closing writes the `user_language=en` cookie for 365 days. The same cookie drives the server redirect of addresses without a language prefix | Live check showed the bar; source `HeaderNotifications.tsx`, `useUserLanguage.ts`, `cookies.ts` |
| Shopify Geolocation | Browser language and location | A recommendation pop-up | A country or region recommendation is not shown again for 14 days after the customer accepts or dismisses it; language recommendations appear in every new session. The app was shut down on 2025-03-24 | Shopify Help Center |
| MDN | No suggestion. The language menu offers "remember language", which writes the `preferredlocale` cookie and lets the server redirect with a 302 | None | None | Live check showed no bar; MDN discussion #739 |
| Microsoft Learn | None seen | None | None | Live check of an `en-us` page showed no bar |
| Google Cloud docs | Not verified; the live check had a `zh-CN` browser preference | Opening the English address led straight to the `?hl=zh-cn` Chinese page, without asking | None | Live check |
| Docusaurus, VitePress, Starlight | No built-in feature | None | None | Docusaurus discussion #5839 suggests a server-side redirect, and its maintainers worried about cookies and GDPR; Starlight only labels fallback pages for missing translations |

Standards and guidance:

- [Google Search Central](https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites)
  advises against redirecting automatically based on what you think the user's
  language may be, because users and search engines may then not see all
  versions; it advises linking to the other language versions instead. Its
  [locale-adaptive pages](https://developers.google.com/search/docs/specialty/international/locale-adaptive-pages)
  notes say the crawler's default IP addresses appear to be in the USA and its
  requests carry no `Accept-Language`.
- [W3C Internationalization: guiding users to translated pages](https://www.w3.org/International/questions/qa-site-conneg)
  considers it usually helpful to guide readers automatically by their browser
  language settings, combined with per-page language links and a remembered
  choice. An IP address does not reliably say which language a reader wants;
  language names are written in their own language; flags do not stand for
  languages.
- [MDN: Accept-Language](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Accept-Language)
  notes that `navigator.languages` may hold only part of the preferences, to
  reduce fingerprinting, and that an explicit user choice must not be
  overridden.
- The [Smashing Magazine 2022](https://www.smashingmagazine.com/2022/05/designing-better-language-selector/)
  language selector checklist: nudge rather than redirect, use non-modal UI,
  allow overrides.
- [WebKit tracking prevention](https://webkit.org/tracking-prevention/): after 7
  days of Safari use without interaction with a site, Safari deletes all of
  that site's script-writable storage, including `localStorage` and cookies
  written from JavaScript.

### What the evidence says {#evidence-conclusions}

1. **Suggest, never redirect.** Google and Smashing advise against redirecting
   by a guessed language. W3C finds negotiation usually helpful, but it is
   discussing a server that picks a language version for one address; every
   OINK address already names its language, and a static site has no server to
   negotiate with, so the only choices are a redirect or a suggestion. Google
   Cloud docs switched directly in the live check, which Google's search
   guidance does not recommend.
2. **Use the browser language, not the location.** Apple looks at the country
   first because it needs a shopping region; a documentation site needs a
   language the reader can read. A static site cannot see the IP address
   either.
3. **Suggest only when the target page exists.** Apple requires a matching
   `hreflang`. GitHub does not check, because every article is translated. Most
   OINK sites translate only part of their pages.
4. **Write the copy in the target language.** Apple does. GitHub writes it in
   English, which works only for readers who read English, yet the reader this
   bar is for may not read the current page's language.
5. **Quiet periods differ:** 30 days (Apple), 14 days (Shopify's region
   suggestion), 365 days (GitHub, in effect permanent). In Safari, a reader who
   stays away for 7 days of Safari use loses every record a script wrote, so a
   long period only helps readers who come back often.

## Goals and non-goals {#goals}

### Goals {#goals-list}

1. When the browser's preferred language differs from the page and the page has
   a translation in it, show a suggestion written in that language in the first
   frame.
2. One close silences that language; a reader who picked a language explicitly
   gets that choice respected.
3. No network request, no cookie, no server; single-language sites and pages
   without translations gain no bytes.
4. No effect on search engines: no redirect, `hreflang` and canonical unchanged,
   and the suggestion's text is not part of the static HTML text.
5. No layout shift and no interruption: not a dialog, no focus move, no
   animation.

### Non-goals {#non-goals}

- Any automatic redirect, including a client-side one.
- Inferring language from the IP address, time zone or location.
- Language negotiation at a root address without a language prefix (`/`). It is
  related but a different behavior ([open decision 5](#open-decisions)).
- Country, region or currency selection.
- Syncing the reader's preference to a server or across domains.
- Analytics and tracking.
- Machine translation, or suggesting a language the page is not translated into.

## Proposed behavior {#design}

### When it shows {#when}

It shows only when all of these hold; otherwise the page shows nothing:

1. The site has the feature enabled ([configuration](#configuration)) and the
   page has not turned it off.
2. The output is HTML, the page is not in a frame, and it is not a translation
   comparison pane (`html[data-td-compare-pane]`).
3. Within the same role and version the page has at least one real
   translation: a `language-targets.html` target with `translated: true` that is
   not the current language. This is the language menu's source and is wider
   than `hreflang`: a `noindex` translation stays out of `hreflang` but is still
   readable, so it can still be suggested. From page 2 of a blog index the
   languages paginate differently, so nothing is written.
4. The browser can read and write `localStorage`. Without storage it shows
   nothing, because a close it cannot remember would nag on every page. Apple
   does the same.
5. [Language matching](#matching) yields a language other than the current
   one, and the page has a translation in it.
6. The reader has not closed a suggestion for that language in the last 365
   days.

The suggestion is there in the first frame, with no delay and no scroll
trigger. If the reader does nothing, every later page that qualifies shows it
again. There is no implicit rule such as "mute after being ignored N times":
such rules are hard to predict, and closing takes one click.

### Language matching {#matching}

The preference list is the reader's explicit choice, if any, followed by
`navigator.languages` (or `navigator.language` when that is empty). Each entry
is compared in order with the languages this page is available in,
**including the current one**. The first entry that matches any available
language decides:

1. First compare language and script. Both sides are expanded with
   `Intl.Locale.prototype.maximize()`, so `zh-TW` is `zh-Hant`, `zh-CN` and
   `zh` are `zh-Hans`, `sr` is `sr-Cyrl`, and both `en-GB` and `en-US` are
   `en-Latn`.
2. Then fall back to the primary language subtag alone, so `zh-TW` can match a
   page that only has a `zh-CN` translation.
3. Where the browser has no `Intl.Locale`, only step 2 runs.

A match on the current language shows nothing. Apple and GitHub compare only the
first two letters; step 1 lets a site that offers both Simplified and
Traditional Chinese, or Serbian in both Cyrillic and Latin, suggest the right
one.

| Reader preference | Page | Translations | Result |
| --- | --- | --- | --- |
| `zh-CN, zh, en` | `en` | `zh-CN` | Suggest Chinese |
| `en-US, zh-CN` | `en` | `zh-CN` | Nothing: the first entry is the current language |
| `ja, en` | `en` | `zh-CN` | Nothing: no `ja` translation, and the next entry is the current language |
| `ja, zh, en` | `en` | `zh-CN` | Suggest Chinese |
| `zh-TW, en` | `en` | `zh-CN` | Suggest Simplified Chinese (primary-language fallback) |
| `zh-TW, en` | `en` | `zh-CN, zh-TW` | Suggest Traditional Chinese |
| `zh-CN`, explicit choice `en` | `en` | `zh-CN` | Nothing: the explicit choice comes first |
| `zh-CN`, Chinese suggestion closed | `en` | `zh-CN` | Nothing |
| `en-US`, explicit choice `zh-CN` | `en` | `zh-CN` | Suggest Chinese |

A page shows at most one suggestion.

### Copy {#copy}

The structure is fixed: one sentence, one action, one close button. The whole
bar is written **in the target language** and carries that language's `lang`
and `dir`. These are the four proposed strings; `{{ .Language }}` is the target
language's `languages.<lang>.label` from the site configuration, the same name
the language menu shows:

| Key | `en` | `zh` | `zh-tw` | `ja` |
| --- | --- | --- | --- | --- |
| `language_suggest_label` | Language suggestion | 语言建议 | 語言建議 | 言語の提案 |
| `language_suggest_message` | This page is also available in {{ .Language }}. | 此页面也有{{ .Language }}版本。 | 此頁面也有{{ .Language }}版本。 | このページは{{ .Language }}でもご覧いただけます。 |
| `language_suggest_action` | Read in {{ .Language }} | 阅读{{ .Language }}版 | 閱讀{{ .Language }}版 | {{ .Language }}で読む |
| `language_suggest_close` | Close language suggestion | 关闭语言建议 | 關閉語言建議 | 言語の提案を閉じる |

Because the copy is written in the target language, `{{ .Language }}` is almost
always that language's own name (the Chinese bar says 中文, the Japanese bar
says 日本語), so the grammar around it is fixed per locale. The other 28 locale
files are filled in by native translators during implementation, never with
English.

Writing rules:

- State the fact: the page is also available in Chinese. Do not say "we
  detected your browser or location": it is unsettling and often wrong.
- No flags, no country names.
- No question and no yes/no answer. The link is yes; closing is no.
- Repeat the language name in the action, so a screen reader that reads the
  link on its own still makes sense.

### Placement and appearance {#placement}

- **Slot.** Every layout that calls `version-banner.html` calls the new
  `language-suggest.html` just before it. In the reading shells that is the
  start of `<article>`, before the breadcrumb and title; on Landing it is the
  start of `<main>`. The fixed navbar and the sticky offsets of the sidebar and
  TOC are untouched. Apple and GitHub put the bar at the very top of the page;
  in OINK the fixed navbar owns that band, and a bar there would change every
  offset tied to the 50px navbar.
- **Appearance.** It reuses the `td-page-notice` structure with a new modifier.
  Background and border are neutral; only the action link uses the accent: this
  is a suggestion, not a warning. The icon is a decorative `fa-language`, as in
  the language menu. The close button sits at the inline end. On desktop the bar
  is one line; on narrow screens it wraps and the close button stays at the end
  of the first line.
- **No animation.** The bar appears with the page and is removed outright on
  close.
- **Hero blog posts.** Like the version notice, after the hero
  ([open decision 4](#open-decisions)).
- **Other notices.** When the version notice also shows, the suggestion comes
  first. When the R1 announcement is built it shares this slot; their order is
  decided in that proposal.

### Memory and expiry {#memory}

State lives in one `localStorage` key, per origin:

```json
{
  "choice": { "lang": "zh-CN", "at": 1764806400000 },
  "dismissed": { "ja-JP": 1764806400000 }
}
```

| Reader action | Written | Effect | Lifetime |
| --- | --- | --- | --- |
| Sees the bar and does nothing | Nothing | Later pages that qualify keep showing it | None |
| Follows the bar's action | `choice` set to the target language | Nothing on pages in that language. Later pages in other languages that have this translation still suggest it | 365 days, refreshed on every explicit choice |
| Switches with the language menu or list, the `X` key or the command palette | `choice` set to the chosen language | As above. Choosing the current language means "this is the language I read" | As above |
| Closes the bar | `dismissed[target]` set to now | That language is no longer suggested on any page; other languages are unaffected | 365 days |
| Storage unavailable or unreadable | Nothing | Nothing shows; an invalid value is removed, as the preset boot script does | None |
| Away from the site for 7 days of Safari use | Safari clears storage | Treated as a first visit | None |

**Why closing records one language rather than "prefers the current language",
as GitHub does.** GitHub only shows its bar on English pages, so recording
"prefers English" has no side effect there. OINK supports any default language
and suggests in both directions. A reader who closes the Chinese suggestion on
an English page has only said they will read English right now; recording
"prefers English" would make them see "also available in English" on Chinese
pages.

**Why 365 days.** Apple's 30 days serve a shopping region it wants to confirm
again after a while. A documentation reader who closes a suggestion in their own
language has shown they can read the current one. GitHub Docs, serving the same
kind of reader, chose 365 days. A timestamp rather than a permanent record lets
old entries be pruned and leaves room to change the policy later. In Safari,
"365 days" in practice means "as long as the reader comes back within 7 days".

**No close counter.** Apple's script supports "opt out after N closes", but its
live configuration uses one. A counter is one more piece of state with no
visible benefit.

### First paint without layout shift {#first-paint}

A suggestion inserted after first paint pushes the content down. On a first
visit the script is not cached yet, and a first visit is exactly when the bar
is most likely to appear. Therefore:

1. At build time, each real translation of the page gets one
   `<template data-td-language-suggest="<language tag>">` holding the complete
   bar markup. Template content is inert: not rendered, not part of the page
   text, and not hidden text.
2. Right after the templates comes an inline decision script. When the parser
   reaches it, it synchronously reads `localStorage`, `navigator.languages` and
   `<html lang>`, picks one template and inserts it in its own place. The
   content below has not been parsed yet, so nothing shifts.
3. The decision script's source lives under `assets/js/` and is minified and
   inlined. Its bytes are the same on every page, so it needs one CSP hash.
4. Storage writes (the action, the close button, the other language controls)
   are implemented once in the base script. Following the action before the
   base script loads still navigates; it just records nothing.

To write the copy in the target language, the templates render a view template
through the target-language page's `.Render`. Tested on 2026-12-04 with Hugo
0.171.0 in a scratch site: calling `.Render` on the Japanese translation from an
English page made `T` return the Japanese strings, while the same template
called through `partial` still returned English. Keys in the site's i18n files
override the theme's and the theme fills in the rest, as with ordinary `T`, so
no second string table is needed. The copy depends only on the target language,
so it can be cached per target language with only the link replaced per page.

Byte cost: about 1 KB for the decision script and about 0.4 KB per translation
(estimates, not measured). Single-language sites, pages with the feature off and
pages without translations write nothing.

### Configuration {#configuration}

```yaml
params:
  ui:
    language_suggest: true   # proposed default, see open decision 1
```

- Booleans only. Any other value warns once and uses the default.
- A page or cascade can turn it off with `language_suggest: false`, for example
  on campaign pages or legal text. Resolution follows the other `ui` keys.
- The quiet period, placement and copy are not configurable. A site can
  override the four strings in its own i18n files.

### Outputs, privacy and search engines {#outputs}

- HTML only. Print, Markdown, LLMS, RSS and the search index carry neither the
  templates nor the copy.
- Without JavaScript nothing shows; the language menu works as before.
- No network request, no cookie, no use of the IP address, time zone or
  location. `navigator.languages` is compared locally and never sent anywhere.
  `localStorage` is written only after the reader clicks; showing the bar
  writes nothing.
- No redirect; `hreflang` and canonical are unchanged.
- The bar's content sits in a `<div>` with `data-nosnippet` (Google honors the
  attribute only on `span`, `div` and `section`). A crawler that runs
  JavaScript may see the bar (for example Googlebot rendering a Chinese page
  with an English preference); the attribute keeps it out of search snippets,
  and `lang` marks it as a passage in another language.
- When languages live on different domains, the action link is absolute and
  each domain keeps its own record.
- Targets stay within the current role and version, as in the language menu.

### Accessibility and localization {#accessibility}

- The root element is an `<aside>` named by `language_suggest_label`, with the
  target language's `lang` and `dir`.
- It is inserted during parsing, so screen readers meet it in document order.
  No live region and no focus move.
- The close button's hit area is at least 24×24 CSS pixels, and at least 44×44
  for coarse pointers; after a keyboard close, focus moves to
  `#td-main-content`.
- Logical properties throughout, covering right-to-left languages: on an
  English page, the bar for an Arabic reader runs right to left as a whole.
- Forced colors, narrow screens and long labels are covered. The bar is hidden
  in print.
- All 32 locale files gain the same four keys; `check-i18n.py` keeps them
  identical in structure.

## Compatibility and migration {#compatibility}

- With the default on, multilingual sites show the suggestion after upgrading,
  with no configuration. Sites that do not want it set
  `params.ui.language_suggest: false`. The changelog must say so.
- Each HTML page of a multilingual site gains the templates and the decision
  script, so the affected HTML goldens are updated deliberately.
- Sites with a CSP add the new inline script hash. The deployment guide's CSP
  section lists the script.
- No content migration; no existing key is renamed.

## Implementation plan {#implementation}

Theme (`github.com/pgsty/oink`):

| Part | Where | Owning check |
| --- | --- | --- |
| Slot and templates | New `layouts/_partials/language-suggest.html`, called before `version-banner.html` in all 9 layouts that call it; a new target-language view template | `bin/check-shell.py`: the show and no-show matrix |
| Target set | Reuse `language-targets.html` and add the target page to its result, for `.Render` | `bin/check-shell.py`, `bin/check-goldens.py` |
| Decision script | New `assets/js/language-suggest-boot.js`, minified and inlined | `node --test`: the matching table, expiry, unavailable storage, frames and compare panes; the decision script and the base script read and write the same storage format |
| Storage writes | A delegated listener in the base script; `cycleLanguage` in `keyboard-nav.js`; `switch_language` in `action-registry.js` | `node --test`; `bin/check-keyboard.py`, `bin/check-actions.py` |
| Style | A `td-page-notice` modifier in `assets/css/td/alerts.css`; no new layer | `bin/check-stylesheets.py` |
| Strings | Four keys in each of the 32 locale files | `bin/check-i18n.py` |
| Configuration | Default in `hugo.yaml`; warning and fallback for non-booleans; generated schema | `bin/check-params.py`, `bin/generate-config-schema.py --check` |
| Output limits | Absent from print, Markdown, LLMS and RSS | `bin/check-output.py`, `bin/check-goldens.py` |
| Fixture | Bilingual pages in `tests/site` with and without a translation, a page with the feature off, a paginated blog | The checks above |

Documentation site (`oink.pgsty.com`): one section each in the Shell and
Architecture contracts, in both languages; a "Language suggestion" section in
the multilingual guide; the new inline script in the deployment guide's CSP
section; the configuration reference.

## Verification {#verification}

After the theme unit checks, validate with the site's `make check` and
`make browser`. Browser tests set `navigator.languages` through the `locale`
option of a Playwright context:

1. `zh-CN` on an English page with a Chinese translation: the bar appears in
   Chinese in the first frame, and no `layout-shift` entry recorded by
   `PerformanceObserver` comes from it.
2. `en-US` on the same page: no bar. `zh-CN` on an English page without a
   translation: no bar.
3. After closing, a reload and another English page with a Chinese translation
   both show no bar. With `ja-JP` and a Japanese translation, the Japanese
   suggestion still appears.
4. After following the action and going back to the English page, Chinese is
   still suggested. Chinese pages show no bar.
5. After choosing English in the language menu, `zh-CN` on an English page shows
   no bar.
6. With an init script that makes `localStorage` throw: no bar and no console
   error.
7. No bar inside a comparison pane.
8. Screenshots reviewed for right-to-left Arabic, phone width, dark mode and
   forced colors; axe reports nothing new.
9. No network request and no new cookie.

## Acceptance criteria {#acceptance}

- Every row of the [when it shows](#when) and [language matching](#matching)
  tables has an automated test whose result matches the table.
- The bar is there in the first frame and causes no layout shift.
- After a close, that language is not suggested on any page of the origin for
  365 days; other languages are unaffected.
- After an explicit choice, pages in the chosen language show no suggestion.
- Single-language sites, pages without translations and pages with
  `language_suggest: false` write no bytes.
- Print, Markdown, LLMS, RSS and the search index contain nothing of it; the
  static HTML text contains none of its copy.
- The 32 locale files match in structure, and their copy is written by native
  translators.
- No network request and no cookie.

## Open decisions {#open-decisions}

1. **Default on or opt-in.** Recommended: on. It acts only on multilingual
   sites and only on pages with a real translation, writes nothing otherwise,
   and its value lies in being there on the reader's first visit. Roadmap R1
   says that every item adding markup must be opted into; that rule was written
   by an agent while drafting, not decided by the owner, and the owner should
   confirm whether it applies here.
2. **This page's translation only, or fall back to the target language's home
   page.** Recommended: this page only. Sending the reader to a home page loses
   what they were reading, and the language menu already offers that path. A
   fallback would need a separate sentence, "this site is available in
   Chinese", as a fifth string.
3. **Quiet period.** Recommended: 365 days for both a close and an explicit
   choice. The alternative is 90 or 180 days for a close.
4. **Position in hero blog posts.** Recommended: after the hero, like the
   version notice. The alternative is before the hero, which has to deal with
   the hero's overlay navbar.
5. **Language negotiation at the root `/`.** On sites with
   `defaultContentLanguageInSubdir`, the root address is a redirect page.
   Choosing the home page there by browser language is the one place where
   GitHub Docs and MDN redirect automatically. Recommended: a separate proposal.
6. **Repeat the language name in the action.** Recommended: yes (see
   [copy](#copy)). The alternative is a verb alone, such as "Read".

## Decision log {#decision-log}

- **2026-12-04 (owner):** Asked for this: when a reader visits the English site
  and the browser language or region corresponds to another language version,
  show a first-visit bar at the top, as Apple's site does, in a language the
  reader understands, asking whether to go there, and gone once closed. The
  owner noted that OINK gives no "this page has a Chinese version" guidance on a
  first visit, and asked Claude to research industry practice and design the
  expiry, timing, copy and scope.
- **2026-12-04:** Claude did the research: Apple's banner script and live
  configuration, the GitHub Docs source, live checks of MDN, Microsoft Learn and
  Google Cloud docs, and the Google, W3C, WebKit and Shopify documentation. It
  verified cross-language string rendering on Hugo 0.171.0 and wrote this draft.
  The owner asked for fully autonomous execution, so every value here is a
  recommendation awaiting the owner's decision.
