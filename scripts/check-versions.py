#!/usr/bin/env python3
"""Verify that each archived edition is its release-day manuscript, and optionally its output.

hugo.yml names each archived edition's `manuscript` commit in a cascade entry.
content/<edition>/ must equal that commit's content/docs/ (without design/) and
home page, and data/home/<edition>/ its data/home/, file for file. With
--public, the built edition must carry the archive notice, no edit links and
its own search index in both languages.
"""

import argparse
import re
import subprocess
import sys
from pathlib import Path

SITE = Path(__file__).resolve().parents[1]
LANGUAGES = ("en", "zh")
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


def check_sources(edition, commit):
    expected = {"docs/" + path: blob for path, blob in blobs(commit, "content/docs/").items()
                if not path.startswith("design/")}
    expected.update({path: blob for path, blob in blobs(commit, "content/").items()
                     if path in ("_index.md", "_index.zh.md")})
    for name, want in (("content/" + edition, expected), ("data/home/" + edition, blobs(commit, "data/home/"))):
        have = working(name)
        if have != want:
            changed = sorted(path for path in want.keys() & have.keys() if want[path] != have[path])
            fail(f"{name} differs from {commit[:7]}: changed {changed[:5]}, "
                 f"missing {sorted(want.keys() - have.keys())[:5]}, extra {sorted(have.keys() - want.keys())[:5]}")
    pages = sum(1 for path in expected if path.startswith("docs/") and path.endswith(".md") and not path.endswith(".zh.md"))
    return pages


def check_output(public, edition, pages, default_language):
    for lang in LANGUAGES:
        root = public / edition if lang == default_language else public / edition / lang
        html = sorted((root / "docs").rglob("index.html"))
        manual = [p for p in html if "http-equiv" not in p.read_text()[:2000].lower()]
        if len(manual) != pages:
            fail(f"{root.relative_to(public)}/docs has {len(manual)} pages, expected {pages}")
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


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--public", type=Path, help="also check this build output")
    parser.add_argument("--default-language", choices=LANGUAGES, default="en",
                        help="language published without a URL prefix")
    args = parser.parse_args()
    for edition, commit in editions():
        pages = check_sources(edition, commit)
        if args.public:
            check_output(args.public.resolve(), edition, pages, args.default_language)
        scope = f"; {pages} pages per language built with archive notices" if args.public else ""
        print(f"{edition}: content/{edition} and data/home/{edition} match {commit[:7]}{scope}")


if __name__ == "__main__":
    main()
