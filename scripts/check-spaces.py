#!/usr/bin/env python3
"""Verify the Chinese working copy, legacy bookmarks and role-owned outputs."""
import argparse
import json
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlsplit
from xml.etree import ElementTree


class Document(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.canonical = self.canonical_url = self.refresh = self.lang = ""
        self.alternates = {}
        self.static_tables = 0
        self.heading_links = set()
        self.in_main = self.in_heading = False
        self.feed(path.read_text())

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "html":
            self.lang = a.get("lang", "")
        if tag == "main":
            self.in_main = True
        if tag == "h2":
            self.in_heading = True
        if tag == "a" and self.in_main and self.in_heading and a.get("href"):
            self.heading_links.add(a["href"])
        if "td-table-scroll--static" in a.get("class", "").split():
            self.static_tables += 1
        if tag == "meta" and a.get("http-equiv", "").lower() == "refresh":
            self.refresh = a["content"].split("url=", 1)[-1]
        if tag == "link" and a.get("rel") == "canonical":
            self.canonical_url = a["href"]
            self.canonical = urlsplit(self.canonical_url).path
        if tag == "link" and a.get("hreflang"):
            self.alternates[a["hreflang"]] = urlsplit(a["href"]).path

    def handle_endtag(self, tag):
        if tag == "main":
            self.in_main = False
        if tag == "h2":
            self.in_heading = False


def check_redirect(path, canonical):
    redirect = Document(path)
    if (redirect.canonical != canonical or not redirect.refresh
            or urljoin(redirect.canonical_url, redirect.refresh) != redirect.canonical_url):
        raise ValueError(f"{path}: expected redirect and canonical to {canonical}")


def feed_contents(xml):
    # Hugo absolutizes links in native RSS after the template renders. The
    # historical copies use rooted links to the same origin. Compare both
    # representations at the channel's address, including the article bodies.
    channel = xml.find("channel")
    base = urlsplit(channel.findtext("link"))
    origin = f"{base.scheme}://{base.netloc}/"
    return [(element.tag, (element.text or "").replace(f'="{origin}', '="/'), element.attrib)
            for element in channel.iter()]


def check_section(public, prefix, suffix, bookmarks):
    section = public / prefix / suffix
    feed = (section / "index.xml").read_bytes()
    xml = ElementTree.fromstring(feed)
    canonical = f"/{prefix}/{suffix}"
    if xml.findtext("channel/language") != "zh-CN" or urlsplit(xml.findtext("channel/link")).path != canonical:
        raise ValueError(f"{section}: RSS channel does not identify the Chinese section")
    for item in xml.findall("channel/item"):
        link = item.findtext("link")
        if item.findtext("guid") != link or not urlsplit(link).path.startswith(canonical):
            raise ValueError(f"{section}: unexpected feed item {link}")
    for old, _ in bookmarks:
        legacy = ElementTree.parse(public / old / suffix / "index.xml").getroot()
        if feed_contents(legacy) != feed_contents(xml):
            raise ValueError(f"{old}/{suffix}: legacy RSS differs from the canonical feed")
    target = f"/{prefix}/_print/{suffix}"
    if Document(public / target.lstrip("/") / "index.html").refresh:
        raise ValueError(f"expected a printable document at {target}, found a redirect")
    for _, old in bookmarks:
        check_redirect(public / old / suffix / "index.html", target)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("public", type=Path)
    parser.add_argument("--role", default="spec", help="role containing the Design working copy")
    parser.add_argument("--default-language", choices=("zh", "en"), default="zh")
    parser.add_argument("--build-log", type=Path, help="detect colliding output files")
    args = parser.parse_args()
    public = args.public
    if args.build_log and "Duplicate target paths:" in args.build_log.read_text():
        raise ValueError(f"Hugo reported competing output files in {args.build_log}")
    chinese = "" if args.default_language == "zh" else "zh/"
    english = "" if args.default_language == "en" else "en/"
    prefix = (args.role + "/" + chinese).rstrip("/")
    home = f"/{prefix}/"
    root = public / prefix
    bookmarks = [("docs/design", "_print/docs/design"), ("en/docs/design", "en/_print/docs/design"),
                 ("zh/docs/design", "zh/_print/docs/design"), ("spec/zh", "spec/zh/_print")]
    bookmarks = [(page, printable) for page, printable in bookmarks if page != prefix]
    design = Path(__file__).resolve().parents[1] / "content/docs/design"
    routes = set()
    hidden = set()
    for source in sorted(design.rglob("*.zh.md")):
        route = source.relative_to(design).as_posix().removesuffix(".zh.md").removesuffix("_index").strip("/")
        suffix = route + "/" if route else ""
        canonical = home + suffix
        routes.add(canonical)
        front_matter = source.read_text().split("---", 2)[1]
        if "\ntoc_hide: true\n" in front_matter:
            hidden.add(canonical)
        doc = Document(root / suffix / "index.html")
        if doc.lang != "zh-CN" or doc.canonical != canonical or doc.refresh or doc.static_tables:
            raise ValueError(f"{source}: expected canonical Chinese HTML at {canonical}")
        if set(doc.alternates.values()) - {canonical}:
            raise ValueError(f"{canonical}: offered a translation outside the working copy")
        if not (root / suffix / "index.md").read_text().startswith("# "):
            raise ValueError(f"{canonical}: missing Markdown manuscript")
        for bookmark, _ in bookmarks:
            old = public / bookmark / suffix
            check_redirect(old / "index.html", canonical)
            if canonical + "index.md" not in (old / "index.md").read_text():
                raise ValueError(f"{old}: Markdown does not point to the working copy")
        if source.name == "_index.zh.md":
            check_section(public, prefix, suffix, bookmarks)

    term, = (root / "categories").glob("*/index.html")
    if Document(term).heading_links != routes:
        raise ValueError(f"{term}: category does not match the Chinese source inventory")
    search, = root.rglob("offline-search-index.*.json")
    entries = json.loads(search.read_text())
    if {urlsplit(row["ref"]).path for row in entries} != routes - {home}:
        raise ValueError(f"{search}: expected every manuscript below the SPEC homepage")
    nav = json.loads((root / "navigation.json").read_text())
    pending = [nav["root"]]
    urls = set()
    while pending:
        node = pending.pop()
        urls.add(urlsplit(node["url"]).path)
        pending.extend(node.get("children", []))
    visible = {route for route in routes if not any(route.startswith(section) for section in hidden)}
    if nav["language"] != "zh" or urls != visible:
        raise ValueError("SPEC navigation does not match the Chinese source inventory")
    if home + "architecture/index.md" not in (root / "llms.txt").read_text():
        raise ValueError("the SPEC LLMS index omitted the architecture contract")
    sitemap = ElementTree.parse(root / "sitemap.xml")
    locations = {urlsplit(node.text).path for node in sitemap.iterfind("{*}url/{*}loc")}
    if not routes <= locations or any(not url.startswith(home) for url in locations):
        raise ValueError("the working space sitemap does not identify its canonical URLs")
    for old in ("docs/design", "en/docs/design", "zh/docs/design", "spec/zh/docs/design"):
        check_redirect(public / old / "proposals/local-search/index.html", home + "decisions/local-search/")
    if chinese:
        check_redirect(public / args.role / "index.html", home)
    for unused in ("en", "v1.8", "v1.9", "v1.10"):
        directory = public / args.role / unused
        if directory.exists():
            raise ValueError(f"unexpected Design edition or language output at {directory}")
    if (public / chinese / "categories/设计契约/index.html").exists():
        raise ValueError("the Chinese public taxonomy still counts legacy Design addresses")
    # The English blog legitimately has a Design category of its own.
    english_design = Document(public / english / "categories/design/index.html").heading_links
    if not english_design or any(not url.startswith(f"/{english}blog/") for url in english_design):
        raise ValueError("the public Design category should contain its own blog posts")
    for lang in ("en", "zh"):
        search, = public.glob(f"offline-search-index.{lang}.*.json")
        if any("/docs/design/" in row["ref"] or urlsplit(row["ref"]).path.startswith(f"/{args.role}/") for row in json.loads(search.read_text())):
            raise ValueError(f"{search}: current Docs search contains a SPEC page or a redirect")
    print(f"{home} verified {len(routes)} Chinese manuscripts, canonical URLs, legacy redirects, print, RSS, search and navigation.")


if __name__ == "__main__":
    main()
