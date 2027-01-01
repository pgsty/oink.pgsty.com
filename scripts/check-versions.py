#!/usr/bin/env python3
"""Verify that each archived edition is its release-day manuscript, and optionally its output.

hugo.yml names each archived edition's `manuscript` commit in a cascade entry.
content/<edition>/ must equal that commit's content/docs/ (without design/) and
home page. data/home/<edition>/ matches its own top-level landing files,
excluding older editions already archived at the time. With
--public, the built edition must carry the archive notice, no edit links and
its own search index in both languages.
"""

import argparse
import json
import re
import subprocess
import sys
from pathlib import Path

SITE = Path(__file__).resolve().parents[1]
LANGUAGES = ("en", "zh")
MANIFEST = re.compile(r'<script\b[^>]*\bid="?td-action-manifest"?[^>]*>(.*?)</script>', re.S)
EDIT_ACTION = re.compile(r"""data-td-action=(?:"edit_page"|'edit_page'|edit_page)(?=[\s>])""")


def fail(message):
    sys.exit(f"Version check failed: {message}")


def git(*args):
    return subprocess.run(["git", *args], cwd=SITE, check=True, capture_output=True, text=True).stdout


def editions():
    config = (SITE / "hugo.yml").read_text()
    found = re.findall(
        r"versions: \[(v\d+\.\d+)\]\}\}\}\n    params:\n(?:      .*\n)*?      manuscript: ([0-9a-f]{40})\n",
        config,
    )
    if not found:
        fail("hugo.yml names no archived edition with a manuscript commit")
    return found


def blobs(commit, prefix):
    """Map paths below prefix to blob ids at commit."""
    listing = git("ls-tree", "-r", commit, "--", prefix)
    return {line.split("\t", 1)[1][len(prefix):]: line.split()[2] for line in listing.splitlines()}


def working(directory):
    files = sorted(p for p in (SITE / directory).rglob("*") if p.is_file())
    if not files:
        return {}
    ids = git("hash-object", "--", *(str(p) for p in files)).split()
    return {p.relative_to(SITE / directory).as_posix(): blob for p, blob in zip(files, ids)}


def check_sources(edition, commit, build_drafts):
    expected = {"docs/" + path: blob for path, blob in blobs(commit, "content/docs/").items()
                if not path.startswith("design/")}
    expected.update({path: blob for path, blob in blobs(commit, "content/").items()
                     if path in ("_index.md", "_index.zh.md")})
    landing = {path: blob for path, blob in blobs(commit, "data/home/").items()
               if "/" not in path}
    for name, want in (("content/" + edition, expected), ("data/home/" + edition, landing)):
        have = working(name)
        if have != want:
            changed = sorted(path for path in want.keys() & have.keys() if want[path] != have[path])
            fail(f"{name} differs from {commit[:7]}: changed {changed[:5]}, "
                 f"missing {sorted(want.keys() - have.keys())[:5]}, extra {sorted(have.keys() - want.keys())[:5]}")
    # The v1.9 manuscript includes a draft CLI guide. Only -D builds
    # publish it. Limit the check to YAML front matter, since the writing
    # guide itself contains a draft: true example.
    pages = dict.fromkeys(LANGUAGES, 0)
    for path in expected:
        if not path.startswith("docs/") or not path.endswith(".md"):
            continue
        text = (SITE / "content" / edition / path).read_text()
        front = text.split("---\n", 2)
        if not build_drafts and len(front) == 3 and not front[0] and re.search(
                r"^draft:[ \t]+true[ \t]*$", front[1], re.M):
            continue
        pages["zh" if path.endswith(".zh.md") else "en"] += 1
    return pages


def check_output(public, edition, pages, default_language):
    for lang in LANGUAGES:
        root = public / edition if lang == default_language else public / edition / lang
        html = sorted((root / "docs").rglob("index.html"))
        manual = [p for p in html if "http-equiv" not in p.read_text()[:2000].lower()]
        if len(manual) != pages[lang]:
            fail(f"{root.relative_to(public)}/docs has {len(manual)} pages, expected {pages[lang]}")
        for page in manual:
            text = page.read_text()
            where = page.relative_to(public)
            if "fa-box-archive" not in text:
                fail(f"{where} has no archive notice")
            if EDIT_ACTION.search(text):
                fail(f"{where} offers to edit a frozen manuscript")
            if "td-nav-version-menu" not in text:
                fail(f"{where} has no version menu")
        # Production builds fingerprint the index name; development builds do not.
        indexes = [p for p in public.glob(f"offline-search-index.{edition}.{lang}.*json")
                   if re.fullmatch(rf"offline-search-index\.{re.escape(edition)}\.{lang}(?:\.[0-9a-f]+)?\.json", p.name)]
        if len(indexes) != 1:
            fail(f"{edition}/{lang} has no search index of its own")


def check_redirects(public, archived):
    """Patch tags open their archive; current-version links lead to the default manual."""
    config = (SITE / "hugo.yml").read_text()
    current = re.search(r"^defaultContentVersion: (v\d+\.\d+)$", config, re.M)[1]
    redirects = (public / "_redirects").read_text().splitlines()
    def patch_tags(series):
        # Keep every published patch URL working as the pin and archive advance.
        return sorted({series + ".0"} | {
            "v" + p.stem for p in (SITE / "content/release").glob("*.md")
            if re.fullmatch(re.escape(series) + r"\.\d+", "v" + p.stem)
        })

    for series in archived:
        for patch in patch_tags(series):
            if f"/{patch}/* /{series}/:splat 301" not in redirects or f"/{patch} /{series}/ 301" not in redirects:
                fail(f"{patch} must redirect (301) to its archived manual")
    for alias in [current, *patch_tags(current)]:
        if f"/{alias} / 302" not in redirects or f"/{alias}/zh/ /zh/ 302" not in redirects:
            fail(f"{alias} home must temporarily redirect (302) to the default site")
        if (f"/{alias}/docs/* /docs/:splat 302" not in redirects
                or f"/{alias}/zh/docs/* /zh/docs/:splat 302" not in redirects):
            fail(f"{alias} manual paths must temporarily redirect (302) to the default manual")
        if any(line.startswith(f"/{alias}/* ") for line in redirects):
            fail(f"{alias} must scope current-version redirects to manual paths, never whole-site /*")
        for language in ("", "zh/"):
            for name in ("index.md", "llms.txt", "navigation.json"):
                path = f"/{language}{name}"
                if f"/{alias}{path} {path} 302" not in redirects:
                    fail(f"{alias}{path} must temporarily redirect (302) to {path}")
    # A host may apply a redirect before it serves a file. No rule may cover a
    # file an archived edition publishes, by its name or its directory.
    rules = [fields[0] for fields in (line.partition(" #")[0].split() for line in redirects)
             if len(fields) in (2, 3) and fields[0].startswith("/")]
    for series in archived:
        for file in (public / series).rglob("*"):
            if not file.is_file():
                continue
            address = "/" + file.relative_to(public).as_posix()
            addresses = {address}
            if file.name == "index.html":
                directory = address.removesuffix("index.html")
                addresses |= {directory, directory.rstrip("/")}
            for rule in rules:
                if any(a == rule or (rule.endswith("/*") and a.startswith(rule[:-1])) for a in addresses):
                    fail(f"redirect rule {rule} covers the archived file {address}")


def check_version_links(public, default_language):
    """A pinned link must survive the next release: the user manual offers one, Design never."""
    for lang in LANGUAGES:
        docs = public / ("" if lang == default_language else lang) / "docs"
        pinned = set()
        for page in docs.rglob("index.html"):
            manifest = MANIFEST.search(page.read_text())
            if manifest and any(action.get("id") == "copy_version_link" and action.get("available")
                                for action in json.loads(manifest[1]).get("actions", [])):
                pinned.add(page.parent.relative_to(docs).as_posix())
        leaked = sorted(route for route in pinned if route == "design" or route.startswith("design/"))
        if leaked:
            fail(f"{lang}/docs/design must not offer a pinned version link: {leaked[:3]}")
        if "start" not in pinned:
            fail(f"{lang}/docs/start should offer a pinned version link")


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--public", type=Path, help="also check this build output")
    parser.add_argument("--build-drafts", action="store_true",
                        help="the output was built with Hugo -D / --buildDrafts")
    parser.add_argument("--default-language", choices=LANGUAGES, default="en",
                        help="language published without a URL prefix")
    parser.add_argument("--no-version-links", action="store_true",
                        help="the build turns params.ui.version_link off")
    args = parser.parse_args()
    archived = []
    for edition, commit in editions():
        archived.append(edition)
        pages = check_sources(edition, commit, args.build_drafts)
        if args.public:
            check_output(args.public.resolve(), edition, pages, args.default_language)
        scope = f"; {pages['en']} EN and {pages['zh']} ZH pages with archive notices" if args.public else ""
        print(f"{edition}: content/{edition} and data/home/{edition} match {commit[:7]}{scope}")
    if args.public:
        check_redirects(args.public.resolve(), archived)
        if not args.no_version_links:
            check_version_links(args.public.resolve(), args.default_language)
        pinned = "" if args.no_version_links else "; pinned version links cover the manual, not Design"
        print(f"Redirects keep archived files reachable{pinned}.")


if __name__ == "__main__":
    main()
