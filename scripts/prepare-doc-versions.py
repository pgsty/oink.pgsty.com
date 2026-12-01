#!/usr/bin/env python3
"""Assemble the bilingual documentation archives from the site's Git history."""

import io
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import tarfile
import tempfile

import yaml


SITE = Path(__file__).resolve().parents[1]
WORK = Path("tmp/versions")
# The release commit in the documentation repository, not the theme's tag.
RELEASES = {
    "v1.7.0": "50819366af2cfd54f5ac672b3d799f178822d5a1",
    "v1.6.0": "53ffb8ad82453a313473df3b807020df7e73b0a8",
    "v1.5.1": "18cca3dd03f44f53398903500df9b9b6a605e4e4",
    "v1.4.0": "db20c4ecb4a833afe06417a967d9f93ad57e9a77",
    "v1.3.2": "2f5a90acc594f3bf6790a54abeadc367fff82c65",
    "v1.2.0": "292a9128dff7c0e6459968abc13887eac1b482bb",
    "v1.1.0": "85f16bf555f0673c858947ba303da9d475cd1e91",
    "v1.0.0": "bf9bb04d3ffe95f85a17d59851d97815b71f3747",
}


def git(*args, repo=SITE):
    return subprocess.check_output(["git", "-C", repo, *args])


def snapshot(commit, collection, *paths):
    directory = WORK / collection / commit
    if not directory.exists():
        archive = git("archive", commit, *paths)
        directory.parent.mkdir(exist_ok=True)
        with tempfile.TemporaryDirectory(dir=WORK) as temporary:
            tree = Path(temporary) / "tree"
            with tarfile.open(fileobj=io.BytesIO(archive)) as files:
                files.extractall(tree, filter="data")
            try:
                tree.rename(directory)
            except OSError:
                if not directory.is_dir():  # Another preparation may have finished first.
                    raise
    return directory


def mount(source, target, version=None):
    entry = {"source": str(source), "target": target}
    if version:
        entry["sites"] = {"matrix": {"versions": [version]}}
    return entry


def write(path, content):
    path.parent.mkdir(parents=True, exist_ok=True)
    if not path.exists() or path.read_text() != content:
        with tempfile.NamedTemporaryFile(mode="w", dir=path.parent, delete=False) as output:
            output.write(content)
        Path(output.name).replace(path)


def edition_index(latest):
    source = "https://github.com/pgsty/oink.pgsty.com/tree"
    for filename, language, current, home in (
        ("editions.md", "", "Current manual", "Home"),
        ("editions.zh.md", "/zh", "当前文档", "首页"),
    ):
        lines = [(Path("versions") / filename).read_text().rstrip()]
        for patch, commit in [(latest, None), *RELEASES.items()]:
            series = patch.rsplit(".", 1)[0]
            prefix = f"/{series}" if commit else ""
            provenance = f"[`{commit[:7]}`]({source}/{commit}/content/docs)" if commit else current
            manual = f"[{series}]({prefix}{language}/docs/)"
            notes = f"[{patch}]({language}/release/{patch[1:]}/)"
            lines.append(f"| {manual} | [{home}]({prefix}{language}/) | {notes} | {provenance} |")
        write(WORK / "current/content/docs" / filename, "\n".join(lines) + "\n")


# Use ordinary links for these published artifacts so the Markdown export
# resolves their version just as the HTML render hook does. In the selected
# sources these autolinks appear in prose, outside the example listings.
ARTIFACT_LINK = re.compile(
    r"<(https://oink\.pgsty\.com/(?:skill(?:\.zh)?\.md|(?:zh/)?(?:llms\.txt|docs/llms-full\.txt|navigation\.json)))>"
)


def archive_pages(tree, version, branch):
    content = tree / "content"
    corrections = Path("versions") / version / "content"
    adapted = WORK / version / "content"
    pages = {page.relative_to(root): page for root in (content, corrections)
             for page in (root / "docs").rglob("*.md")}
    files = []
    for name, page in sorted(pages.items()):
        source = page.read_text()
        # The escaped shortcode examples remain verbatim.
        body = source.replace('{{< include file="parts/', '{{< include file="archive/' + version + '/parts/')
        body = ARTIFACT_LINK.sub(r"[\1](\1)", body)
        if page.is_relative_to(corrections):
            # The page actions should open the maintained correction in Git.
            if body.startswith("---\n"):
                _, front, text = re.split(r"(?m)^---[ \t]*$", body, maxsplit=2)
                meta = yaml.safe_load(front) or {}
            else:
                meta, text = {}, "\n" + body
            meta["github_branch"] = branch
            meta["path_base_for_github_subdir"] = {
                "from": "^" + re.escape(adapted.as_posix()) + "/", "to": corrections.as_posix() + "/",
            }
            body = "---\n" + yaml.safe_dump(meta, allow_unicode=True, sort_keys=False) + "---" + text
        if body != source:
            write(adapted / name, body)
            files.append(name.as_posix())
    return {**mount(adapted, "content", version), "files": files}


def case_cards(tree, version, lang, groups):
    """Read the cards the release homepage selected, without publishing its case library."""
    cases = []
    filename = "index.zh.md" if lang == "zh" else "index.md"
    for page in sorted((tree / "content/case").glob("*/" + filename)):
        case = yaml.safe_load(page.read_text().split("---", 2)[1])
        slug = page.parent.name
        url = case.get("site_url") or case.get("manual_link") or f"case/{slug}/"
        card = {
            "title": case["title"],
            "text": re.split(r"(?<=[。.!?])\s+|(?<=。)", case["description"].strip(), maxsplit=1)[0],
            "url": "/" if url.rstrip("/") == "https://oink.pgsty.com" else url,
            "image": f"{version}/images/home-cases/{slug}/{case['images'][0]}",
        }
        cases.append((case, card))
    if not groups:
        cases.sort(key=lambda row: row[0]["date"], reverse=True)
        return [{"items": [card for _, card in cases]}]
    result = []
    for group in groups:
        members = [row for row in cases if row[0].get("case_group") == group["key"]]
        featured = [row for row in members if row[0].get("case_featured")] or members
        featured.sort(key=lambda row: row[0]["weight"])
        result.append({**group, "items": [card for _, card in featured]})
    return result


def home_mounts(commit, version):
    tree = snapshot(commit, "home-sources", "content/_index.md", "content/_index.zh.md", "data/home", "content/case")
    data = WORK / version / "home"
    for lang in ("en", "zh"):
        home = yaml.safe_load((tree / f"data/home/{lang}.yaml").read_text())
        images = home["hero"]["image"]
        for mode in ("light", "dark"):
            images[mode] = f"{version}/{images[mode]}"
        cases = home["cases"]
        cases["groups"] = case_cards(tree, version, lang, cases.get("groups"))
        for section in home["sections"]:
            if isinstance(section, dict) and section.get("key") == "cases":
                section["partial"] = "versions/case-cards.html"
        write(data / f"{lang}.json", json.dumps(home, ensure_ascii=False, indent=2) + "\n")
    return [
        {**mount(tree / "content", "content", version), "files": ["_index.md", "_index.zh.md"]},
        mount(data, f"data/editionhomes/{version}"),
        {**mount(tree / "content/case", f"static/{version}/images/home-cases"), "files": ["**/*.webp"]},
    ]


def prepare():
    os.chdir(SITE)
    WORK.mkdir(parents=True, exist_ok=True)
    site_params = yaml.safe_load(Path("hugo.yml").read_text())["params"]
    latest = site_params["tdVersion"]["latest"]
    default = latest.rsplit(".", 1)[0]
    versions = [default]
    mounts = [mount("content", "content", default), mount(WORK / "current/content", "content", default)]
    edition_mounts = {default: mounts.copy()}
    cascades = []
    for patch, commit in RELEASES.items():
        version = patch.rsplit(".", 1)[0]
        versions.append(version)
        tree = snapshot(commit, "sources", "content/docs", "assets/parts", "static", "hugo.yml", "go.mod")
        params = yaml.safe_load((tree / "hugo.yml").read_text())["params"]
        requirements = (tree / "go.mod").read_text().splitlines()
        if params["tdVersion"]["latest"] != patch or f"require github.com/pgsty/oink {patch}" not in requirements:
            raise ValueError(f"{commit} does not document {patch}")
        edition_mounts[version] = [
            archive_pages(tree, version, site_params.get("github_branch", "main")),
            mount(tree / "content", "content", version),
            *home_mounts(commit, version),
            mount(tree / "assets/parts", f"assets/archive/{version}/parts"),
            {**mount(tree / "static", f"static/{version}"), "files": ["skill*.md", "images/**"]},
        ]
        mounts.extend(edition_mounts[version])
        sites = {"matrix": {"versions": [version]}}
        cascades.append({"target": {"sites": sites}, "params": {
            "version_status": "archived", "version": params["version"],
            "tdVersion": params["tdVersion"], "hugoMinVersion": params["hugoMinVersion"],
            "github_branch": commit,
            "path_base_for_github_subdir": {"from": "^tmp/versions/.+?/content/", "to": "content/"},
        }})
    # Only 1.7 used the retired social shortcode. Render its original examples
    # with the implementation that shipped in the same theme release.
    legacy = WORK / "social-v1.7"
    for template in ("layouts/_shortcodes/social.html", "layouts/_partials/content/markdown-escape-inline.html"):
        write(legacy / template, git("show", "v1.7.0:" + template, repo=SITE.parent / "oink").decode())
    social = mount(legacy / "layouts", "layouts", "v1.7")
    edition_mounts["v1.7"].append(social)
    shared_mounts = [
        mount("versions/layouts", "layouts"),
        mount("../oink/layouts/_partials/landing/home-data.html", "layouts/_partials/versions/theme-home-data.html"),
        mount("../oink/layouts/_partials/content/site-link.html", "layouts/_partials/versions/theme-site-link.html"),
        mount("../oink/layouts/_partials/content/image-resolve.html", "layouts/_partials/versions/theme-image-resolve.html"),
        mount("../oink/layouts/_markup/render-codeblock-markmap.html", "layouts/_partials/versions/theme-markmap.html"),
        mount("layouts", "layouts"), mount("data", "data"), mount("assets", "assets"), mount("static", "static"),
    ]
    mounts.extend([social, *shared_mounts])
    edition_index(latest)
    segments = {v: {"includes": [{"sites": {"matrix": {"versions": [v]}}}]} for v in versions}
    segments["current"] = segments[default]
    config = {
        "defaultContentVersion": default,
        "versions": {v: {"weight": i} for i, v in enumerate(versions, 1)},
        "segments": segments,
        "module": {"mounts": mounts},
        "params": {
            "versions": [],
            "footer_center_info": "Powered by [OINK](https://github.com/pgsty/oink)",
        },
        "languages": {"en": {"params": {"version_menu": "Documentation versions"}},
                      "zh": {"params": {"version_menu": "文档版本"}}},
        "cascade": cascades,
    }
    write(WORK / "hugo.json", json.dumps(config, ensure_ascii=False, indent=2) + "\n")
    return config, edition_mounts, shared_mounts


if __name__ == "__main__":
    if sys.argv[1:] == ["--build"]:
        from version_build import build
        build(SITE, WORK, prepare)
    elif not sys.argv[1:]:
        prepare()
    else:
        sys.exit("usage: prepare-doc-versions.py [--build]")
