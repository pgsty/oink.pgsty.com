---
title: Use the OINK CLI
linkTitle: OINK CLI
description: Build the optional Go executable locally, initialize a pinned Starter, inspect existing sites, and validate a single-site upgrade before writing.
weight: 40
icon: fa-solid fa-terminal
search_keywords: [OINK CLI, oink, doctor, check, init, upgrade, offline, JSON]
last_verified: 2026-10-04
---

The optional `oink` CLI calls Hugo. The instructions below use commit `99d8e96` of `oink-cli`. Run `oink --help` to see its six commands.

The October 4 documentation also describes a local maintenance candidate, identified as `0.1.0-dev` too. Sections marked “October 4 candidate” retain its workflows. Match the command help to your executable before using those examples. The dated record identifies the tested files and binaries. [CLI contract](/docs/design/decisions/cli/) · [Acceptance record](/docs/design/research/2026-10-03-cli-maintenance-acceptance/)

## Build and install locally {#install}

Use a fresh `oink-cli` checkout, Go 1.26.0 or newer, and Make.

```sh
git switch --detach 99d8e96a18f81b376f4715d47c82e6ac1ba0c46b
make deps
make build
./bin/oink --version
./bin/oink --help
make install
export PATH="$HOME/.local/bin:$PATH"
```

`make deps` downloads Go dependencies. `make install` writes to `$HOME/.local/bin` by default. The September 29 macOS arm64 run used Go 1.27.1, Hugo Extended 0.166.0 and OINK v1.1.0. The October platform results identify their own local binaries. [September run](/docs/design/research/2026-09-29-cli-acceptance/) · [October platform results](/docs/design/research/2026-10-03-cli-maintenance-acceptance-r6-r8/#a18)

## Create a site from the fixed Starter {#init}

Prepare the exact theme in the module cache, then create a bilingual site.

```sh
GOWORK=off GOTOOLCHAIN=local go mod download github.com/pgsty/oink@v1.3.2
export GOMODCACHE="$(go env GOMODCACHE)"
oink init my-docs --languages en,zh
```

`init` validates the site before writing to a new or empty directory. Choose `en` (default), `en,zh`, or `all` (English, Chinese, and French). The embedded MIT-licensed Starter comes from `137843b25bacd76ddd1f7ce71330bf2e3155b954`. This executable sets the theme to v1.3.2, writes its two Go checksums and disables `enableGitInfo` for the first build.

Edit `baseURL`, the title, and the sample content. Run ordinary Hugo from the site directory. [Starter tutorial](/docs/start/starter/)

```sh
cd my-docs
GOWORK=off HUGO_MODULE_WORKSPACE=off GOPROXY=off HUGO_MODULE_PROXY=off hugo --environment production
cd ..
```

**October 4 candidate.** Its `--profile` option selected `project`, `docs`, `blog`, or `book`. The six-command executable rejects that option.

## Create ordinary content {#authoring}

**October 4 candidate.**

Start from the initialized bilingual site above. Preview a new bundle and its
Chinese draft, inspect the diff and candidate result, then apply the saved plan:

```sh
oink new content/docs/guide --site ./my-docs --title "Getting started" --translations zh --kind docs --plan new-guide.json
oink plans apply new-guide.json --site ./my-docs
```

`--language` defaults to the effective default language; `--kind` defaults to
`page` and also accepts `docs`, `blog`, or `book`. The site-relative bundle path
must map unambiguously through actual content mounts and their language-site
matrix. Language directories retain distinct physical indexes; shared filenames
use the actual language relationships. Existing bundles or
same-page sibling files are preserved. The primary file is an ordinary page;
selected translation files are drafts with the supplied title as placeholder.
They remain unreviewed until explicit human review. Each proposed file must
be recognized as one actual site-owned Hugo page with actual rendered outputs;
link-only/no-output, ignored or build-never new files cannot pass merely because
existing content builds cleanly.
Saving a plan does not write those site files. Apply rechecks the bound fresh
directory and source state and preserves later editor attachments on failure.

Configure editor hints and snippets with the ordinary site editor. The CLI
no longer generates these settings.

## Inspect pages and committed impact {#project-graph}

**October 4 candidate.**

Use an actual page ID, Hugo Path, permalink or captured source path. The
language:path ID removes multilingual selector ambiguity:

```sh
oink inspect 'en:/docs/old' --site my-docs --offline --json
oink impact --since HEAD --site my-docs --offline --json
oink check links --since HEAD --site my-docs --offline --json
```

Choose IDs from the actual captured page facts; these example pages must exist
in your site. `inspect` exposes observed references, actual outputs, translation
peers and physical bundle inputs. `impact` renders the selected committed Git
tree and the current site, including old deleted identities and unchanged
inbound pages. Changed global configuration/templates/data and uncertain
ownership expand scope. An observed alias output with unproven page ownership
also causes full scope, without guessing an owner from front matter.

`check --since` currently runs the full current check. Read
`data.check_scope: full` separately from causal `data.impact.full_scope`.
Completed `inspect`/`impact` queries return `0` while quality findings remain
in `data.current_check`; full checking retains policy findings `1`. Missing
or unrenderable history is required incomplete `2`: known current facts remain
visible, while old identities and changes stay unknown. Current external
local dependencies are never borrowed as historical bytes. A committed
site-owned theme is supported; symlink/submodule and required unsupported or
incomplete history states are explicit limits.

## Preview and apply a content move {#content-moves}

**October 4 candidate.**

```sh
oink move content/docs/old content/docs/new --site my-docs --offline \
  --plan /tmp/oink-move-plan.json --json
oink plans apply /tmp/oink-move-plan.json --site my-docs --offline --json
```

Use clean physical site-relative file/bundle paths and save the new plan
outside the selected site. The preview shows original checks, a provisional
route probe, final validation, translation/attachment mappings, byte/full-mode
diffs, actual old/new routes, alias advice and manual references. A provisional
probe may report stale-link findings `1`; only the final candidate can validate
the plan. Raw HTML, shortcode output, transformed or ambiguous destinations
are not rewritten. Repeated ordinary Markdown destinations can also stay
manual when exact source/output occurrence ownership is unproven, including
aggregate/print output. Their final broken targets return `1` and no plan is
saved. Review manual source locations and actual output pointers in your editor,
then create a fresh preview. A moved attachment needs a proven new published
URL, not merely a new physical path. Paired equal-byte processed image outputs
can be proven while absolute original-resource URLs remain manual; those
unproven URLs are not constructed automatically.
Aliases are advice for review, not automatically serialized front matter.

Explicit saved apply captures and regenerates the actual proof before selected
writes. Complete source hashes/modes/inventory, external inputs and fresh
target directories remain guarded. Existing targets, later source/attachment/
configuration edits or mode changes return `2` without overwriting them.
The move preserves original modes and binary bytes, unrelated files and the
Git index; it does not commit. The resulting ordinary Hugo inputs remain
buildable with Hugo independently of the CLI. Inspect the named recovery
directory if an apply reports a failure during writes.

## Diagnose and validate an existing site {#check}

Select a single site. `doctor` inspects its tools, configuration and resolved theme. `check` also builds in a temporary directory and checks local links, anchors, resources, and supported machine outputs.

```sh
oink doctor --site ./my-docs
oink check --site ./my-docs --release --json > check.json 2> check.log
```

`--release` disables both workspaces and the environment module replacement for these checks. `--keep-work` keeps the disposable directory for inspection. Select a site-local configuration or a subpath with `--config FILE` or `--base-url URL`.

The CLI keeps Hugo warnings visible during the isolated build.

**October 4 candidate.** Its `check links` and `--since` workflows are described below. The six-command executable accepts `check` without a positional check name.

## Select checks and record project policy {#project-policy}

**October 4 candidate.**

Create a regular `oink.yaml` at the site's root when the project needs explicit
checking policy. It uses `schema_version: oink.policy/v1` in one YAML document.
Keep languages, menus, URLs and theme versions in existing Hugo/module inputs.
Unknown policy keys/groups, invalid reviews and required disabled groups
return `2`.

This example retains required links and demonstrates a reviewed finding and
a separately deployed URL scope. Replace illustrative paths and review
metadata with actual project decisions:

```yaml
schema_version: oink.policy/v1
checks:
  links: {enabled: true, required: true}
rules:
  ANCHOR_MISSING: warning
exclusions:
  - rule_id: REFERENCE_MISSING
    file: docs/legacy/index.html
    reason: Reviewed legacy reference awaiting removal
    reviewed_by: site-maintainer
    reviewed_at: "2026-10-03T00:00:00Z"
external_scopes:
  - url: https://example.org/status/
    reason: Separately deployed status application
    reviewed_by: site-maintainer
    reviewed_at: "2026-10-03T00:00:00Z"
```

Rules use exact diagnostic IDs and `error`, `warning` or `info`. Exclusion
globs use clean relative paths; recursive `**` and escape paths are unsupported.
Excluded findings stay visible with `disposition: "excluded"` and review
metadata. Checks never create review records as a side effect. Required
build/input/tool failures and unsupported coverage remain `2` despite policy.

For a site at `https://example.org/manual/`, same-origin HTML `/status/`
references normally fail as outside the published base path. The reviewed
scope declares that separate application; availability remains untested.
Complete path-segment matching excludes `/status-other/`. A scope cannot hide
missing targets inside `/manual/` or required local machine-output references.

Without a policy, `check` enables required links, translations and style.
`check links`, `check translations` and `check style` each select one required
engine; unselected groups report optional `not_checked`. Explicit policy groups
can disable optional checks. Every check retains its strict Hugo prerequisites.

## Declare translation coverage {#translations}

**October 4 candidate.**

Start with Hugo's actual page identities in `check --json` (`data.pages`), then
declare the source `Page.Path` scope and required enabled languages. Paths are
Hugo source identities, independent of slug, URL, aliases or language prefixes.
Extend the same single `oink.yaml` object; this complete example also declares
protected prose and the baseline path:

```yaml
schema_version: oink.policy/v1
checks:
  links: {enabled: true, required: true}
  translations: {enabled: true, required: true}
  style: {enabled: true, required: true}
translations:
  scopes:
    - path: /docs/handbook
      source_language: en
      required_languages: [zh]
      mode: localized
      drafts: include
      constraints:
        explicit_ids: true
        ids: [setup]
        placeholders: ["${SERVICE_NAME}"]
        code_labels: [bash]
        required_fields: [title]
        equal_fields: [weight]
style:
  protected:
    - file: content/docs/handbook.md
      literal: "${SERVICE_NAME}"
      count: 1
baseline: .oink/baseline.json
```

Use real page paths, filenames, IDs and protected literals from your project.
`mode` defaults to `localized`, `drafts` to `include`. Strict mode with
`explicit_ids: true` requires complete recognized explicit-ID correspondence;
localized mode protects the selected `ids`. Placeholder counts, named fenced
code, required dotted fields and equal dotted values are separate opt-in
constraints. Other prose, heading counts and code may differ.

`drafts: ignore` skips draft sources and treats draft targets as unavailable;
`require-published` requires the source and required targets in the production
view. Hugo-disabled known languages are optional `not_applicable`; unknown
languages fail policy loading. Without scopes, existing default-language pairs
and duplicate relationships are inspected, but universal localization is not
required. JSON `data.translations` distinguishes missing, draft and hash-review
states. An explicit nonpublishable analysis includes draft/future/expired pages
without replacing production output or publishing them.

## Inspect source rules and provenance {#native-content}

**October 4 candidate.**

```sh
oink check style --site ./my-docs --json
```

Generic rules inspect recognized explicit IDs and declared protected prose.
The parser follows effective Hugo `markup.goldmark.parser.attribute.title`
and `.block`, plus `markup.goldmark.extensions.passthrough.enable` and its
configured `.delimiters`. These settings remain in Hugo configuration.
It keeps original UTF-8/CRLF/BOM offsets and accepts
unknown valid YAML/TOML/JSON front matter. Code, shortcode bodies, raw HTML and
math contents are excluded from prose evidence; an attribute after a fence is
not treated as a supported code attribute. Unsupported required source syntax
or absent declared protected inputs returns `2`.

The small native OINK v1.1.0 catalog reports advisory code/table conflicts,
deprecated attribution fields and attributes the published theme drops.
`data.native_rule_provenance` records immutable source/license hashes. The
catalog runs only for a SHA-verified actual public module-cache mount. Other
versions, replacements, vendor copies and unknown identities report optional
`native-theme-rules: not_checked`; generic rules still run. Review this coverage
before treating the check as complete for a particular component.

## Review translations and apply metadata plans {#review-plans}

**October 4 candidate.**

Use the exact Hugo IDs or unambiguous captured source filenames from the report:

```sh
oink translations status --site ./my-docs --json
oink translations diff 'en:/docs/handbook' --site ./my-docs
oink translations review 'en:/docs/handbook' 'zh:/docs/handbook' \
  --site ./my-docs --reviewed-by site-maintainer \
  --reason 'Reviewed source and translation together' --plan /tmp/oink-review.json
oink plans apply /tmp/oink-review.json --site ./my-docs
```

Review previews `.oink/translations.json` (`oink.translations/v1`) after candidate
validation. It never writes the site during preview. The record binds full
source/translation byte SHA-256 values and explicit reviewer/reason/time.
`--reviewed-at RFC3339` is optional and defaults to current UTC. No record means
`unknown`; `current`, `source_changed`, `translation_changed` and `both_changed`
describe hashes since review, without judging translation accuracy. Modification
time is not review evidence. `diff` shows captured source text for comparison.

To acknowledge completed, reviewed existing findings while keeping them visible:

```sh
oink baseline capture --site ./my-docs --reviewed-by site-maintainer \
  --reason 'Reviewed existing findings for this maintenance baseline' \
  --plan /tmp/oink-baseline.json
oink plans apply /tmp/oink-baseline.json --site ./my-docs
```

The default baseline is `.oink/baseline.json` (`oink.baseline/v1`); `baseline` in
policy can select another clean relative file. Acknowledged exact rule,
normalized location/pointer and condition remain visible with
`disposition: "baseline"` and review metadata. Severity changes do not invalidate
that fingerprint; new conditions still block. Required incomplete work cannot
be captured or hidden by a baseline.

Both preview commands require reviewer and reason. `--plan FILE` creates a new
`oink.plan/v1` file without overwriting; omitting it prints the validated plan
only. Review the readable diff, site, file list and base byte/mode guards before
`plans apply`. That command validates a fresh isolated candidate and refuses
stale guards, escapes, `.git`, symlinks and nonregular files. It writes only
the plan's selected files; these commands do not use `--write`. Failed partial
writes restore owned unchanged files and preserve later editor bytes, modes or
deletions. The reported recovery directory retains original/concurrent evidence.

## Preview and apply one theme upgrade {#upgrade}

On an existing site, choose the published tag you want to test and review the proposed module changes.

```sh
oink upgrade --site ./my-docs --to v1.3.2 --json > upgrade-plan.json
```

Review the module diff and `data.plan_id`. To apply it, use the same site and tag with `--write --expect-plan ID`, substituting the reviewed ID. The CLI validates the candidate and protects dirty module files. A site using `_vendor` needs a separately reviewed vendor refresh.

## Preview and build through Hugo {#hugo}

```sh
oink dev --site ./my-docs -- --port 1315 --bind 127.0.0.1
oink build --site ./my-docs -- --minify
```

Arguments after `--` go directly to Hugo. The CLI shows the effective command
and forwards process cancellation. `dev` runs `hugo server`; `build` selects
the production environment by default and keeps warnings visible. These are
direct Hugo operations by default and may create the site's normal output and
cache files. They do not run the reference checks performed by `oink check`.

## Check and export one build {#checked-artifacts}

**October 4 candidate.**

Choose a real publication URL in `OINK_PUBLIC_BASE_URL`, prepare the site's
exact dependencies, then use a fresh output directory and separate new manifest:

```sh
OINK_ARTIFACT_DIR=$(mktemp -d)
oink build --check --site ./my-docs --release \
  --base-url "$OINK_PUBLIC_BASE_URL" \
  --destination "$OINK_ARTIFACT_DIR/public" \
  --manifest "$OINK_ARTIFACT_DIR/build-manifest.json" --marker
```

Add `--network` to this operation only if its dependencies or required remote
resources need downloading. An example/local publication address is a release
error; ordinary diagnosis reports a warning. `--release` also checks actual
public theme resolution independently of local Git history or declared pins.

Hugo renders one isolated production output. The CLI checks, seals and exports
that same tree without rebuilding or changing site sources. Required incomplete
coverage returns `2`; blocking findings return `1`. Neither result creates a verified
export. An explicit scoped translation policy needing publication-excluded Hugo
identities returns `2`; run standalone `check`/`translations` for the full
nonpublishable maintenance view, or deliberately select a production policy.
The command does not infer identities from filenames.

The destination must be new or empty and its parent must exist. The manifest
must be a new file outside the public tree. Existing entries are preserved;
failed partial export remains explicitly unverified. Optional `--marker` adds
only the artifact identity at `.well-known/oink-build.json`; without the flag,
no marker is added. The local `oink.artifact/v1` manifest records original
input identity, known Git state, effective settings/theme/tools, required
coverage, Hugo routes and exact file digests/modes. It excludes absolute local
paths and logs and is saved with mode `0600`. Keep it outside the upload.

Managed builds allow only `--minify`, `--gc`, `--ignoreCache` and `--noTimes`
after `--`, with optional boolean `=true`/`=false`. The ordinary `build` example
above still accepts transparent Hugo arguments.

## Verify artifacts and a deployed site {#artifact-verification}

**October 4 candidate.**

Immediately before uploading, check the exported directory offline:

```sh
oink artifacts verify --artifact "$OINK_ARTIFACT_DIR/public" \
  --manifest "$OINK_ARTIFACT_DIR/build-manifest.json"
```

This compares the exact files, bytes and full modes. Missing, additional or
modified files invalidate the previous identity. Upload this directory without
rebuilding; preserve its hidden `.well-known` marker when enabled.

After a separately authorized deployment, check its public URL explicitly:

```sh
oink verify --site "$OINK_PUBLIC_BASE_URL" \
  --manifest "$OINK_ARTIFACT_DIR/build-manifest.json" --network
```

Verification reads every declared file and distinct actual Hugo route, including
language/subpath URLs, and compares bounded decoded response digests plus recorded HTML
canonical/language identities and the enabled marker. HTTP cannot inspect local
file modes. Wrong content, a soft-404 or a different captured identity returns
`1`. Timeouts, authentication/rate-limit failures, server unavailability and a
missing required marker return `2`; redirects outside the selected origin/path
are blocked. No credentials are discovered or sent. A build's `--network`
permission does not authorize this later request or any upload.

## Retired CI generation {#ci-generation}

**October 4 candidate.**

`ci init` is removed. Keep CI configuration in the site or Starter.
Local CLI validation does not execute hosted CI or deploy a site. Previously
saved CI plans are rejected by `plans apply`.

## Check explicitly registered sites {#workspace-registry}

**October 4 candidate.**

> [!NOTE] R6 supported local scope accepted
> Workspace and adapter examples passed owning/runtime, actual protocol,
> four-consumer parity/preservation and canonical source/render gates. A07/A15
> supported scope is accepted locally in the
> [R6 record](/docs/design/research/2026-10-03-cli-maintenance-acceptance-r6-r8/#r6).
> They do not describe a published CLI release or a completed platform refresh.

Create a separate registry such as `oink.workspace.yaml` beside your selected
projects. Its only site fields are `name` and `directory`; keep Hugo settings
in each site and checking policy in that site's `oink.yaml`.

```yaml
schema_version: oink.workspace/v1
sites:
  - name: docs
    directory: ../docs-site
  - name: blog
    directory: ../blog-site
```

```sh
oink workspace list --workspace ./oink.workspace.yaml
oink workspace check --workspace ./oink.workspace.yaml --offline --json
oink workspace check links --workspace ./oink.workspace.yaml \
  --sites docs,blog --offline --json
oink check style --workspace ./oink.workspace.yaml --site docs --offline --json
```

| Command | Selection |
| --- | --- |
| `workspace list --workspace FILE` | List explicit entries without running Hugo |
| `workspace check [GROUP] --workspace FILE [--sites NAME,NAME]` | Check all or an exact subset, in registry order |
| `check ... --workspace FILE --site NAME` | Run the normal single-site check for one registered name |
| `plans apply FILE --workspace FILE --site NAME` | Revalidate and apply only a plan bound to that named canonical site |

Names are case sensitive ASCII identifiers matching
`[A-Za-z][A-Za-z0-9_-]{0,63}`. A regular nonsymlink registry has one strict YAML
document, 1–64 nonoverlapping sites and a 256 KiB limit. Directories are literal
relative paths from its actual parent, or absolute paths; no environment/glob
expansion or sibling discovery occurs. Canonical aliases identify the same site
and cannot register it twice. Missing directories remain listed; their check
returns `2`, while the remaining explicit sites are still checked. The aggregate
returns `2` before `1` before `0`, preserving full per-site findings and coverage.
Omitting `--sites` means all registered sites; an explicit list rejects blanks,
duplicates and unknown names and keeps registry order.

A direct command needs `--site NAME`; there is no default registry site. `init`,
`artifacts` and `verify` do not accept registry selection. Save a
reviewed plan outside its site, then explicitly apply it to the same name:

```sh
oink translations review en:/docs/manual zh:/docs/manual \
  --workspace ./oink.workspace.yaml --site docs \
  --reviewed-by 'Maintainer' --reason 'Reviewed terminology and examples' \
  --reviewed-at 2026-10-03T00:00:00Z --plan ./review.plan.json --offline
oink plans apply ./review.plan.json \
  --workspace ./oink.workspace.yaml --site docs --offline
```

Use actual page identities returned by your site's checks for the review
selectors. Selecting `blog` for a plan bound to `docs` returns `2` before a
source write. Preview, validation, freshness and byte/mode safeguards are the
same as direct single-site use; no other registered or neighboring site is
updated automatically.

## Configure already provisioned optional tools {#optional-checkers}

**October 4 candidate.**

The CLI does not install markdownlint, Vale or lychee. After provisioning tools
separately, add explicit entries to the selected site's `oink.yaml`. The current
protocols are markdownlint-cli `0.49.1`, Vale `3.24.0` and lychee `0.24.2`;
other reported versions remain unsupported until qualified.

```yaml
schema_version: oink.policy/v1
tools:
  markdownlint:
    required: false
    config: .markdownlint.yaml
    timeout_seconds: 60
  vale:
    required: false
    config: .vale.ini
    timeout_seconds: 60
  lychee:
    required: false
    config: lychee.toml
    timeout_seconds: 60
```

`enabled` defaults to `true`, `required` to `false`, and `command` to the kind's
name. You can select one provisioned executable by name or absolute path;
commands are not shell snippets. Configuration paths must be clean relative
paths inside the captured site. Process time defaults to 60 seconds, with
bounded nondefault values 1–300. Unavailable optional tools show omissions;
required unavailability or unsupported protocol returns `2`. A problem baseline
or lower rule severity cannot turn required incompletion into success.

Markdownlint and Vale belong to `style`; lychee belongs to `links`. Select the
group whose tools you intend to run:

```sh
oink check style --workspace ./oink.workspace.yaml --site docs --offline --json
oink check links --workspace ./oink.workspace.yaml --site docs --network --json
```

The second command explicitly permits actual external HTTP requests. Without
`--network`, lychee is not invoked: optional coverage is `not_checked`, required
coverage returns `2`. A successful native local-links check does not attest
external availability. HTTP `401`, `403`, `408`, `425`, `429`, `5xx`, DNS/TLS
failures and timeouts are inconclusive, not definite broken links. Other failed
`4xx` responses are typed findings. External locations remain actual output
files and DOM pointers; the CLI does not guess their Markdown line.

For markdownlint, use declarative JSON, YAML or TOML, for example:

```yaml
default: true
MD013: false
```

JS/JSONC configs, custom rules and `extends` are unsupported. The CLI stages
a private rule object behind an unpredictable JSON pointer so upstream rc data
does not change its effective rules. Vale requires an explicit INI and captured
styles. A supported minimal configuration is:

```ini
StylesPath = styles
MinAlertLevel = warning

[*.md]
BasedOnStyles = Project
```

Provide declarative rule files under `styles/Project/`. Supported rule kinds are
`existence`, `substitution`, `repetition`, `occurrence`, `consistency`,
`capitalization` and `sequence`. Actions, scripts, packages, sync, conversion
assets and style pipelines require manual review and are not executed by this
adapter. Lychee accepts these bounded request settings:

```toml
timeout = 10
max_retries = 0
max_concurrency = 8
```

Allowed ranges are 1–300 seconds, 0–3 retries and 1–32 concurrent requests.
The literal `cache = false` is also accepted; `cache = true` is refused. Cache
and preprocessors are disabled; arbitrary extra tool arguments are not
accepted. No adapter fixes or formats source files. Code prose is outside
source attribution; Markdown structure and fence/inline code boundaries remain
available to markdownlint, while Vale receives the prose-only mask. Private
masks preserve proven UTF-8/BOM/CRLF boundaries around front matter, shortcodes,
raw HTML, configured math and attributes; findings from excluded/synthetic text
remain omissions. Only already captured site-owned Markdown is read for prose
tools.

Inspect `data.adapters`, `adapter.KIND` coverage and raw `evidence` before
interpreting an exit. Each adapter retains version/executable/configuration
hashes and protocol provenance. Caller proxy URLs/credentials and Node preload
settings are not forwarded; literal `NO_PROXY`/`no_proxy` host-list data may be
retained for the qualified runtime. This does not disable every operating-system
proxy route or create a network sandbox. Network checks do not verify external
fragments, browser behavior or remote content identity.

## Retired local Studio {#studio}

**October 4 candidate.**

`studio` is removed from the CLI. Use an ordinary editor and `oink dev` for
a site preview. Read maintenance facts through `inspect` and structured reports.
The dated R7 acceptance remains historical evidence for its identified inputs.

### Retired Studio views {#studio-views}

**October 4 candidate.**

Read page and quality facts with `inspect`, `check`, and structured reports.

### Retired browser targets {#studio-tests}

**October 4 candidate.**

The CLI Studio browser test targets are removed with the implementation.
Current CLI checks remain Go and actual Hugo tests.

## Retired general editing {#editing}

**October 4 candidate.**

`edit` and Studio editing are removed. Edit source with an ordinary editor,
then run `check`. `new`, `move`, review records, and baseline plans retain
candidate validation and byte/mode guards. Previously saved editing plans
are rejected. The dated R8 record remains historical evidence.

### Retired edit commands {#editing-cli}

**October 4 candidate.**

The `edit text|field|snippet|attachment` command family is removed.
Run `new --help` or `move --help` for the retained bounded file workflows.

### Retired Studio editing {#editing-studio}

**October 4 candidate.**

The CLI does not serve an editor or accept browser Apply requests.

### Retained plan review {#editing-review}

**October 4 candidate.**

Retained previews display the complete proposed diff. Save a new plan, then
explicitly run `plans apply FILE --site DIR`. Candidate validation, source and
external input guards, and concurrent-edit recovery remain required.

## Network and offline operation {#offline}

Network access is disabled by default; `--offline` makes that choice explicit.
Missing dependencies produce an incomplete result. The CLI does not install
Hugo, download a Go toolchain, change global configuration, or enable telemetry.
Allow the current operation to use the network only when intended:

```sh
oink check --site ./my-docs --network
```

`--network` and `--offline` cannot be combined. Diagnostic and validation
operations use disposable caches; a download there does not establish a
persistent cache for the next offline run. For repeatable offline work,
provision the exact module versions in a normal Go module cache and set
`GOMODCACHE` explicitly as shown above. Include all transitive dependencies
needed by your site. Isolated validation reuses provisioned module download
artifacts, not Hugo's global remote-resource (`GetRemote`) cache. A prewarmed
remote-resource cache alone does not make this check work offline. Materialize
required remote content as local site resources, or explicitly use
`--network` for that build. Theme assets that already ship as local files do
not require such a download.

## Text, JSON, YAML, and automation {#json}

For human-readable text, run `oink check --site ./my-docs`. To read the result in a script, save JSON and the tool log separately.

```sh
oink check --site ./my-docs --json > check.json 2> check.log
```

Standard output contains one `oink.result/v1` object. Exit code `0` means the request completed without blocking findings, `1` reports findings, and `2` means required work could not finish. Read the coverage entries with the exit code.

**October 4 candidate.** Its interface also offered `--yaml`, `-J`, `-Y` and `--verbose`. The six-command build uses the full `--json` option.

OINK {{< param version >}} · [Source manuscript](https://github.com/pgsty/oink.pgsty.com/blob/{{< param manuscript >}}/content/docs/start/cli.md)
