"""Compare every archived manual and search index with its source commit."""

from html.parser import HTMLParser
import json
from pathlib import Path
import subprocess
import sys
from urllib.parse import urlsplit

import yaml


WORK = Path("tmp/versions")
PUBLIC = WORK / "public"


class HomeHTML(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.tags = []
        self.text = []
        self.feed(path.read_text())

    def handle_starttag(self, tag, attrs):
        self.tags.append((tag, dict(attrs)))

    def handle_data(self, data):
        self.text.append(data)


def check_home(version, lang, commit=None):
    route = (f"/{version}" if commit else "") + ("/zh/" if lang == "zh" else "/")
    home = PUBLIC / route.lstrip("/") / "index.html"
    page = HomeHTML(home)
    tags = page.tags
    assert any(tag == "h1" for tag, _ in tags), route
    assert any("td-case-mini__card" in a.get("class", "").split() for _, a in tags), route
    assert not any(a.get("http-equiv", "").lower() == "refresh" for _, a in tags), route
    canonical, = [a["href"] for tag, a in tags if tag == "link" and a.get("rel") == "canonical"]
    assert urlsplit(canonical).path == route, (route, canonical)

    data = f"data/home/{lang}.yaml"
    source = subprocess.check_output(["git", "show", f"{commit}:{data}"]) if commit else Path(data).read_bytes()
    hero = yaml.safe_load(source)["hero"]
    assert hero["eyebrow"] in " ".join(page.text), route
    links = {a["href"] for tag, a in tags if tag == "a" and "href" in a}
    assert route + hero["actions"][0]["url"] in links and route + "docs/" in links, route
    notes = hero["actions"][1]["url"].removeprefix("blog/")
    assert ("/zh/" if lang == "zh" else "/") + notes in links, route
    if commit:
        for mode in ("light", "dark"):
            asset = hero["image"][mode]
            url = f"/{version}/{asset}"
            assert url in home.read_text() and (PUBLIC / url.lstrip("/")).read_bytes() == subprocess.check_output(
                ["git", "show", f"{commit}:static/{asset}"]
            ), (route, url)
        cards = [a["src"] for tag, a in tags if tag == "img" and "/images/home-cases/" in a.get("src", "")]
        assert cards and all((PUBLIC / src.lstrip("/")).is_file() for src in cards), route
    catalog = PUBLIC / ("zh" if lang == "zh" else "") / "docs/editions/index.html"
    catalog_links = {a.get("href") for tag, a in HomeHTML(catalog).tags if tag == "a"}
    assert {route, route + "docs/"} <= catalog_links, (route, catalog)


def check_manual(version, commit, patch):
    listing = set(subprocess.check_output(
        ["git", "ls-tree", "-r", "--name-only", commit, "content/docs"], text=True
    ).splitlines())
    corrections = Path("versions") / version
    listing.update(p.relative_to(corrections).as_posix() for p in (corrections / "content/docs").rglob("*.md"))
    pages = {"en": set(), "zh": set()}
    for name in listing:
        if not name.endswith(".md"):
            continue
        lang = "zh" if name.endswith(".zh.md") else "en"
        prefix = f"/{version}/zh" if lang == "zh" else f"/{version}"
        path = Path(name.removeprefix("content/").removesuffix(".md").removesuffix(".zh"))
        if path.name in {"_index", "index"}:
            path = path.parent
        route = f"{prefix}/{path}/"
        target = PUBLIC / route.lstrip("/")
        assert (target / "index.html").is_file() and (target / "index.md").is_file(), route
        pages[lang].add(route)

    for lang, routes in pages.items():
        check_home(version, lang, commit)
        index, = PUBLIC.glob(f"offline-search-index.{version}.{lang}.*.json")
        indexed = {item["ref"] for item in json.loads(index.read_text())}
        assert indexed == routes, (index, sorted(indexed ^ routes))
        prefix = f"{version}/zh" if lang == "zh" else version
        install = PUBLIC / prefix / "docs/start/from-scratch/index.md"
        assert f"github.com/pgsty/oink@{patch}" in install.read_text(), install
    print(f"{patch} ({commit[:7]}): {len(pages['en'])} EN / {len(pages['zh'])} ZH", flush=True)


def main():
    config = json.loads((WORK / "hugo.json").read_text())
    for lang in ("en", "zh"):
        check_home(config["defaultContentVersion"], lang)
    arguments = []
    for entry in config["cascade"]:
        version, = entry["target"]["sites"]["matrix"]["versions"]
        params = entry["params"]
        check_manual(version, params["github_branch"], params["version"])
        arguments.extend(["--version", version])
    subprocess.run([
        sys.executable, "../oink/bin/check-version-links.py", "--public", PUBLIC,
        "--base-url", "https://oink.pgsty.com/", *arguments,
    ], check=True)


if __name__ == "__main__":
    main()
