#!/usr/bin/env python3
"""Check the current manual and all archived homepages and user guides."""

import argparse
import csv
import hashlib
import json
import re
from pathlib import Path
from urllib.parse import urlsplit

SITE = Path(__file__).resolve().parents[1]
SOURCE_BASE = "https://github.com/pgsty/oink.pgsty.com/blob/"
EDIT_ACTION = re.compile(r"""<a\s[^<>]*?\bdata-td-action=(?:"edit_page"|'edit_page'|edit_page)(?=[\s>])""")


def require(ok, message):
    if not ok:
        raise SystemExit(f"Manual check failed: {message}")


def navigation_nodes(node):
    yield node
    for child in node.get("children", []):
        yield from navigation_nodes(child)


def check_archive(public, source, lang, default_language="en"):
    version = source["edition"].rsplit(".", 1)[0]
    root = public / version
    if lang != default_language:
        root /= lang
    prefix = "/" + root.relative_to(public).as_posix()
    note = "同期原稿" if lang == "zh" else "Source manuscript"
    source_url = f"{SOURCE_BASE}{source['manuscript']}/content/docs/"
    footnote = re.compile(re.escape(f"OINK {version} · [{note}]({source_url}") + r"([^()\s]+)\)")
    routes = {}
    for path in (root / "docs").rglob("index.md"):
        route = "/" + path.parent.relative_to(root).as_posix() + "/"
        markdown = path.read_text()
        match = footnote.search(markdown)
        require(match, f"{prefix}{route} has no {lang} manuscript in Markdown")
        filename = match[1]
        require(filename.endswith(".zh.md") == (lang == "zh"), f"{prefix}{route} links to {filename}")
        html = path.with_suffix(".html").read_text()
        require(source_url + filename in html, f"{prefix}{route} HTML manuscript")
        require(not EDIT_ACTION.search(html), f"{prefix}{route} edits a frozen manuscript")
        require("td-nav-version-menu" in html and "data-td-navbar-autohide" not in html, f"{prefix}{route} version menu")
        require("fa-box-archive" in html, f"{prefix}{route} archive notice")
        require(f"]({prefix}/llms.txt)" in markdown, f"{prefix}{route} Markdown index")
        routes[route] = filename.removesuffix(".zh.md") + ".md" if lang == "zh" else filename

    require(len(routes) == int(source["page_pairs"]), f"{prefix} contains {len(routes)} manual pages")
    inventory = "".join(f"{route}\t{file}\n" for route, file in sorted(routes.items()))
    require(hashlib.sha256(inventory.encode()).hexdigest() == source["routes_sha256"], f"{prefix} routes or source filenames changed")

    expected = {prefix + route for route in routes}
    files = list(public.glob(f"offline-search-index.{version}.{lang}.*.json"))
    require(len(files) == 1, f"{prefix} has {len(files)} search indexes")
    indexed = {item["ref"] for item in json.loads(files[0].read_text())}
    # The 0.1 content section sets search_exclude in its original front matter.
    excluded = {prefix + "/docs/content/"} if version == "v0.1" else set()
    require(indexed == expected - excluded, f"{prefix} search coverage: {indexed ^ (expected - excluded)}")

    nav = json.loads((root / "navigation.json").read_text())
    nodes = list(navigation_nodes(nav["root"]))
    require(nav["language"] == lang and {urlsplit(node["url"]).path for node in nodes} == expected | {prefix + "/"},
            f"{prefix} navigation tree")
    for node in nodes:
        route = urlsplit(node["url"]).path.removeprefix(prefix)
        require(node.get("id") == route, f"{prefix}{route} navigation id: {node.get('id')}")
    full = (root / "docs/llms-full.txt").read_text()
    exported = {urlsplit(url).path.removesuffix("index.md") for url in re.findall(r"^Source: (\S+)$", full, re.M)}
    # The manuscripts also quote sample exports in fenced code. Require every real
    # document header and its original source credit in the aggregate.
    require(expected <= exported, f"{prefix} missing full-text pages: {expected - exported}")
    require(len(set(footnote.findall(full))) == len(routes), f"{prefix} full-text manuscripts")
    require(prefix + "/navigation.json" in (root / "llms.txt").read_text(), f"{prefix} LLMS index")
    home = (root / "index.html").read_text()
    require("td-landing-hero__title" in home and "images/manual-home/" in home,
            f"{prefix} historical homepage and artwork")
    for section in ("blog", "case", "book", "expo", "release"):
        require(not (root / section).exists(), f"{prefix}/{section} must use the current site")
    require(not (root / "docs/design").exists(), f"{prefix} should contain only the user manual")

    if version == "v0.1":
        install = "get-started/docsy-as-module/start-from-scratch"
    elif "/docs/tutorial/create-site/" in routes:
        install = "tutorial/create-site"
    else:
        install = "start/from-scratch"
    command = "hugo mod get github.com/pgsty/oink@" + source["install_ref"]
    require(command in (root / "docs" / install / "index.md").read_text(), f"{prefix} installation pin")
    return len(routes)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("public", type=Path)
    parser.add_argument("--archives", nargs="+", help="verify these snapshots without the full-edition catalog")
    parser.add_argument("--default-language", choices=("en", "zh"), default="en",
                        help="language published without a URL prefix")
    args = parser.parse_args()
    public = args.public.resolve()
    with (SITE / "manuals/sources.tsv").open() as stream:
        sources = list(csv.DictReader(stream, delimiter="\t"))
    if args.archives:
        selected = set(args.archives)
        sources = [row for row in sources if row["edition"] in selected]
        require(len(sources) == len(selected), f"unknown archive in {args.archives}")
    pages = sum(check_archive(public, row, lang, args.default_language) for row in sources for lang in ("en", "zh"))
    if args.archives:
        print(f"{', '.join(args.archives)}: {pages} archived HTML/Markdown pairs, sources, search, navigation and installation pins.")
        return
    edition = re.search(r"^defaultContentVersion: (v\d+\.\d+)$", (SITE / "manuals/hugo.yml").read_text(), re.M)
    latest = re.search(r"^    latest: (?:&[\w-]+ )?(v\d+\.\d+\.\d+)\b", (SITE / "hugo.yml").read_text(), re.M)
    require(edition and latest, "expected a vX.Y manual and an exact tdVersion.latest installation tag")
    current, release = edition[1], latest[1]
    published_series = release.rsplit(".", 1)[0]
    require(published_series == current or any(row["edition"] == release for row in sources),
            f"missing the published {release} manual")
    redirects = (public / "_redirects").read_text().splitlines()
    for row in sources:
        patch = row["edition"]
        series = patch.rsplit(".", 1)[0]
        require(f"/{patch} /{series}/ 301" in redirects, f"{patch} legacy home")
        require(f"/{patch}/* /{series}/:splat 301" in redirects, f"{patch} legacy links")
        require(not (public / patch).exists(), f"{patch} should redirect instead of publishing duplicate files")
    for alias in (current, current + ".0"):
        require(f"/{alias}/* /:splat 301" in redirects, f"{alias} must lead to the default site")
    for lang in ("en", "zh"):
        locale = "" if lang == args.default_language else f"/{lang}"
        docs = public / locale.strip("/") / "docs"
        require(EDIT_ACTION.search((docs / "index.html").read_text()), f"{locale} current manual edit action")
        catalog = (docs / "editions/index.md").read_text()
        for row in sources:
            series = row["edition"].rsplit(".", 1)[0]
            require(f"](/{series}{locale}/docs/)" in catalog, f"{locale} catalog entry for {row['edition']}")
            require(f"](/{series}{locale}/)" in catalog, f"{locale} homepage entry for {row['edition']}")
        require(f"]({locale}/docs/editions/)" in (docs / "index.md").read_text(), f"{locale} manual directory link")
        require(f"github.com/pgsty/oink@{release}" in (docs / "start/from-scratch/index.md").read_text(), f"{locale} current installation pin")
    print(f"{current} and {len(sources)} archives passed: {pages} archived HTML/Markdown pairs, navigation, search, full text and installation pins.")


if __name__ == "__main__":
    main()
