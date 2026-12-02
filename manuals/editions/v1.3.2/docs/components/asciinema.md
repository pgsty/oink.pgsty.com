---
title: Asciinema
linkTitle: Asciinema
description: "Embed a .cast terminal recording that readers can play, pause and copy text from, with the player shipped in the theme."
weight: 210
search_keywords: [Asciinema, terminal recording, cast, asciicast, screencast, demo, player]
---

`asciinema` displays a `.cast` recording in a terminal player. Use it for command-line procedures.
Readers can select and copy the terminal text. The six-minute installation recording on this page is about 196 KB.
This component plays only terminal recordings. Use screenshots or video for graphical interfaces.
The theme includes the player and styles. It downloads nothing at build time and contacts no CDN at runtime.
The runtime loads only in HTML output on pages that use the component.

## Shortest form {#minimal}

`file` is the only required parameter:

```markdown {title="Source"}
{{</* asciinema file="images/install.cast" */>}}
```

{{< asciinema file="images/install.cast" >}}

This is a single-node Pigsty installation on Debian, recorded in a 120×36
terminal: 6 min 42 s of real time, which its 0.5 s idle limit plays back in
about 3 minutes. To try it on your own site,
download the [sample recording](/images/install.cast) to
`static/images/install.cast`. `file` is a path from the site root, and the
same value also finds a file under `assets/`, because the theme looks for a
global resource first. Page-bundle files are not found. Without `title`, the
window title shows the value of `file`.

## Window title and theme {#title-theme}

`title` names the window and `theme` sets the terminal colors:

```markdown {title="Source"}
{{</* asciinema file="images/install.cast" title="Pigsty single-node install" theme="dracula" */>}}
```

{{< asciinema file="images/install.cast" title="Pigsty single-node install" theme="dracula" >}}

The default, `theme="auto"`, follows the site: `td-light` in light mode and
`td-dark` in dark mode, and the player redraws in place when the reader
switches. Any other value fixes the palette in both modes: the player's own
`asciinema`, `dracula`, `gruvbox-dark`, `monokai`, `nord`, `seti`,
`solarized-dark`, `solarized-light` and `tango`, or the theme's `td-light` and
`td-dark`. A fixed light palette such as `solarized-light` looks out of place
on a dark page, so prefer `auto` unless the recording needs its own colors. The
terminal font is always the site's code font.

## Speed, start point and poster {#playback}

For a long recording, `speed` sets the playback rate, `startAt` skips the
opening, and `poster` chooses the frame shown before the reader presses play:

```markdown {title="Source"}
{{</* asciinema file="images/install.cast" title="From 60 seconds in, at double speed"
  speed="2" startAt="60" poster="npt:1:30" */>}}
```

{{< asciinema file="images/install.cast" title="From 60 seconds in, at double speed" speed="2" startAt="60" poster="npt:1:30" >}}

`speed` and `startAt` are numbers, `startAt` in seconds. `poster` uses the
player's `npt:` time notation, so `npt:1:30` is the frame at one minute thirty:
the player above shows that frame and starts playing from second 60.

`idleTimeLimit` shortens every silent stretch to at most that many seconds.
This recording needs none, because its `.cast` header already sets
`idle_time_limit: 0.5`; use it for a recording made without an idle limit.

## Size and fit {#size}

The player takes its terminal size from the `.cast` header and scales to the
width of the column (`fit="width"`). `cols` and `rows` override the header:

```markdown {title="Source"}
{{</* asciinema file="images/install.cast" title="Only 16 rows tall" rows="16" */>}}
```

{{< asciinema file="images/install.cast" title="Only 16 rows tall" rows="16" >}}

A size smaller than the recording clips it: the player above shows 16 of the
36 rows. Use `cols` and `rows` to correct a header that has the wrong size, not
to make the player smaller; for a shorter player, record again in a smaller
terminal.

`fit` decides how the terminal scales: `width` (the default) fits the column
width, `height` fits the container's height, `both` fits both, and `none` keeps
the font at its natural size, so a wide terminal overflows the column.

## Looping and preloading {#autoplay}

`loop` starts again at the end. `preload` fetches the recording as soon as the
player appears, so it starts without a pause when the reader presses play:

```markdown {title="Source"}
{{</* asciinema file="images/install.cast" title="Looping: the first minute after login"
  startAt="0" speed="3" loop="true" preload="true" */>}}
```

{{< asciinema file="images/install.cast" title="Looping: the first minute after login" startAt="0" speed="3" loop="true" preload="true" >}}

`autoplay="true"` starts playback without a click. Avoid it: the reader's
"reduce motion" setting only turns off the player's control animations, not
autoplay, so a moving terminal is forced on everyone. If you must autoplay,
keep the clip very short, add `loop`, and use one per page.

## Inside steps {#in-steps}

A recording works best beside the step it shows: the text says what to do,
the recording shows what happens.

````markdown {title="Source"}
1. Install the dependencies and fetch the installer:

   ```sh
   curl -fsSL https://repo.pigsty.io/get | bash
   ```

2. Run the install; the recording plays the process at four times speed:

   {{</* asciinema file="images/install.cast" title="pig install" speed="4" */>}}

3. Open `http://<node address>:3000` and sign in to Grafana with `admin / pigsty`.
{.steps}
````

1. Install the dependencies and fetch the installer:

   ```sh
   curl -fsSL https://repo.pigsty.io/get | bash
   ```

2. Run the install; the recording plays the process at four times speed:

   {{< asciinema file="images/install.cast" title="pig install" speed="4" >}}

3. Open `http://<node address>:3000` and sign in to Grafana with `admin / pigsty`.
{.steps}

A page can hold any number of players; the script and styles load once.

## Recording a cast file {#recording}

Record with [asciinema](https://docs.asciinema.org/), for example
`asciinema rec --idle-time-limit=2 --cols=100 --rows=28 install.cast`, and
check the result with `asciinema play install.cast` before you commit it.

- Keep the terminal under 100 columns so the text stays legible on a phone,
  and run `clear` before you start.
- Remove secrets before you record. A `.cast` file is plain text, so every
  character typed or printed can be found with `grep`; read the file before
  committing it.
- Commit the file to your site, for example as `static/images/install.cast`
  with `file="images/install.cast"`, rather than pointing at another site's
  `.cast`. A remote recording breaks when that site moves it.

## Output {#outputs}

| Output | Shape |
| --- | --- |
| HTML | A `<div class="td-asciinema">` window frame plus the player; the player CSS/JS and the runtime load on demand, once per page, and only in this output |
| Print | A labelled static link showing the recording's address; no player, no runtime |
| Markdown | A plain Markdown link, `[title](/images/install.cast)` — no component markup, no configuration block |
| RSS | The same plain link |

A recording must never be the only source of information. Write the key commands and output beside it as text or code.
Offline readers, consumers of `llms.txt`, and readers of printed pages receive the link and prose. They do not receive the terminal session.

## Parameter reference {#reference}

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `file` | path (required) | — | Named or first positional parameter. A local path looks in `assets/`, then at the site root. Remote URLs use `http` or `https`. An unsupported scheme warns and omits the player. |
| `title` | plain text | the value of `file` | The window title |
| `theme` | enum | `auto` | `auto` follows the site's colour scheme; or `td-light` `td-dark` `asciinema` `dracula` `gruvbox-dark` `monokai` `nord` `seti` `solarized-dark` `solarized-light` `tango` |
| `fit` | enum | `width` | `width` `height` `both` `none`; anything else warns and uses `width` |
| `cols` / `rows` | integer | from the `.cast` header | Override the terminal size; smaller than the recording clips it |
| `speed` | number | `1` | Playback rate |
| `startAt` | number (seconds) | `0` | Where playback starts |
| `idleTimeLimit` | number (seconds) | from the `.cast` header | Longest a silent stretch plays for |
| `poster` | string | — | The frame shown before playback, `npt:mm:ss` |
| `autoplay` | `"true"` / omitted | off | Play as the page opens; not recommended |
| `loop` | `"true"` / omitted | off | Replay at the end |
| `preload` | `"true"` / omitted | off | Fetch the `.cast` when the page loads |
| `pauseOnMarkers` | `"true"` / omitted | off | Pause at chapter markers |
| `markers` | `time:label,time:label` | — | Chapter markers; see the limits — the labels do not reach the player today |
{.fields meta="type default"}

Boolean-like parameters compare their value with the text `true`. Both `loop="true"` and `loop=true` enable the option. Other values disable it.
Other invalid values warn and use a fallback. Invalid `fit` uses `width`; nonnumeric `speed` uses `1`; nonnumeric `startAt` uses `0`.
Nonnumeric `cols`, `rows`, `idleTimeLimit`, and marker times are ignored.
These warnings do not stop ordinary builds. Review each warning and the rendered player fallback before publication.

## Limits {#limits}

- `markers` labels are lost: the theme flattens the `time:label` list into a
  one-dimensional array, and the player accepts only pairs, so the timeline ends
  up with unlabelled markers. A marker whose time is not a number warns and is
  skipped. When you need chapters, write a list beside the recording.
- The player needs JavaScript: with scripts disabled in the browser, only the
  window frame remains. Print, Markdown and RSS carry a link instead — see
  [Output](#outputs).
- Recordings are not searchable: the site index covers page text, so a command
  that only appears in a recording cannot be found.
- Do not reference a remote `.cast`: `http` and `https` addresses are accepted,
  and the page then depends on someone else's site. Any other scheme, a
  protocol-relative `//host`, or an empty value warns and the component renders
  nothing.
- Keep each clip short: few people finish a recording longer than five or six
  minutes. Split a long procedure into several short ones, each with its own
  text.

## Related {#related}

- [Code blocks](/docs/components/code/) — the key commands and output, copyable
- [Steps](/docs/components/steps/) — the recording beside the step it belongs to
- [Images](/docs/components/image/) — static screenshots: recordings for terminals, screenshots for graphical interfaces
- [Include](/docs/components/include/) — when the same commands appear on several pages

OINK {{< param version >}} · [Source manuscript](https://github.com/pgsty/oink.pgsty.com/blob/{{< param manuscript >}}/content/docs/components/asciinema.md)
