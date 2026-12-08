---
title: Language suggestions
linkTitle: Language suggestions
description: How OINK offers a real page translation, honors a reader’s language choice and remembers a dismissal.
weight: 71
design_kind: decision
design_status: accepted
decision_date: 2026-12-04
aliases:
  - /docs/design/proposals/language-suggestion/
---

> [!NOTE] Accepted, 2026-12-04 (shipped in OINK 1.9.0; unified top-ribbon slot and opt-in defaults refined in Unreleased)
> The [shell contract](/docs/design/shell/#language-suggestion) defines when a suggestion appears. The [runtime contract](/docs/design/architecture/#language-suggestion-runtime) defines storage and rendering. The [multilingual guide](/docs/customize/i18n/#language-suggestion) covers site configuration.
> v1.9.0 accepts a boolean site switch and enables suggestions by default. The documentation site exercises the unreleased behavior with its local `make dev`, `make check` and browser fixtures.

## Offer the translation in the top ribbon {#placement}

A reader may arrive from search or land on the homepage without having used the language menu. OINK offers a direct link to the same page in a preferred language inside the unified full-width top ribbon above the site navbar (`.td-ribbons` / `.td-ribbon--language`), so it never collides with hero artwork or stacks boxed callouts above article headings. The notice uses the target language for the sentence, link and close button. Site-wide `params.ui.language_suggest` defaults to `false` (opt-in) and accepts `false`, `home` (Apple-style homepage suggestion while interior navbar language choices still record reader preference), or `true` (all translated pages). A page or cascade can override the site setting in either direction with `language_suggest: true | false`. The language menu keeps its home-page fallback for manual navigation.

## Resolve competing language preferences {#matching}

For each preference, try its exact normalized tag and then the same language and writing system. The current page wins ties within a matching tier, followed by the site's language order. Consider a different script only after exhausting the reader’s stronger matches. For preferences `pa-PK, en`, an English page with a `pa-IN` translation stays in English. With only `zh-TW` requested and only a `zh-CN` translation available on an English page, OINK can offer Simplified Chinese. An explicit choice leads the preference list.

## Remember the reader's action {#memory}

Closing the Chinese suggestion on an English page silences that target across the origin. It gives no evidence that the reader wants an English suggestion on a Chinese page. Choosing Chinese later clears that dismissal. Each target has an independent record so tabs can dismiss different languages concurrently. Separate language domains keep independent preferences. A silent or unreadable store never prevents normal navigation.

## Render before the navbar {#first-paint}

An inline script after inert translation templates inside `.td-ribbons` inserts the chosen ribbon immediately after the skip link and before the parser reaches the site navbar or article heading. The navbar and article therefore lay out cleanly below the ribbon on first paint without layout shift. The ribbon uses system fonts and wraps cleanly at narrow widths. An early close works while the page’s external scripts are still loading. Returning from the back/forward cache rechecks the stored decision.

## Evidence checked on 2026-12-04 {#industry}

- Apple’s locale switcher filters page alternatives by the country in its `geo` cookie and uses the first two letters of the browser language to choose among same-country candidates. The Chinese, Japanese and US configurations set one dismissal and 30 days. The first opt-out check creates the record and starts the window. Closing later uses the time remaining. The script reads the cookie but does not establish how the server inferred it. The visible copy is localized, while the Chinese and Japanese wrapper labels are in English. [Apple script][apple-script] · [China configuration][apple-cn] · [Japan configuration][apple-jp] · [US configuration][apple-us]
- GitHub Docs offers a translation on English pages with English copy. Its client checks the preference cookie, then the browser languages, taking the first supported two-letter code. Closing sets `user_language=en` with a 365-day expiry. A translated URL can temporarily serve English content, and unprefixed deep links also redirect according to preference. [Notification](https://github.com/github/docs/blob/c6821311120f69980bf7a6964d116d7bb11eb68d/src/frame/components/page-header/HeaderNotifications.tsx#L48-L65) · [Language lookup](https://github.com/github/docs/blob/c6821311120f69980bf7a6964d116d7bb11eb68d/src/languages/components/useUserLanguage.ts#L13-L31) · [Cookie](https://github.com/github/docs/blob/c6821311120f69980bf7a6964d116d7bb11eb68d/src/frame/components/lib/cookies.ts#L9-L14) · [Translation lag](https://github.com/github/docs/blob/c6821311120f69980bf7a6964d116d7bb11eb68d/src/languages/README.md#L51-L61) · [Deep-link tests](https://github.com/github/docs/blob/c6821311120f69980bf7a6964d116d7bb11eb68d/src/languages/tests/redirects.ts#L10-L46)
- Shopify’s retired Geolocation app suppressed accepted or dismissed country recommendations for 14 days. Language recommendations appeared each new session. The app closed on 2025-03-24. [Shopify Help](https://help.shopify.com/en/manual/international/geolocation) · [Retirement notice](https://changelog.shopify.com/posts/geolocation-app-removal)
- WebKit can clear script-writable storage after seven days of Safari use without interaction with the site. Clicks, taps and keyboard entry qualify. Visits and scrolling alone do not reset the clock. Home Screen web apps have a first-party exemption. OINK's 365 days is an application limit while the record survives. [WebKit tracking prevention](https://webkit.org/tracking-prevention/) · [Safari usage days](https://webkit.org/blog/10218/full-third-party-cookie-blocking-and-more/)

[apple-script]: https://www.apple.com/ac/localeswitcher/4/en_US/scripts/localeswitcher.built.js
[apple-cn]: https://www.apple.com/ac/localeswitcher/4/zh_CN/content/localeswitcher.json
[apple-jp]: https://www.apple.com/ac/localeswitcher/4/ja_JP/content/localeswitcher.json
[apple-us]: https://www.apple.com/ac/localeswitcher/4/en_US/content/localeswitcher.json
