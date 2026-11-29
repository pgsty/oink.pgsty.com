#!/usr/bin/env python3
"""Draw the card images that the OINK theme README shows from this site's data.

The theme's GitHub README cannot run CSS or scripts, so every card is a
standalone SVG wrapped in a link, three to a row. Text and icons are converted
to paths with the theme's own IBM Plex and Font Awesome files, so the cards look
the same on every machine. Inputs:

  data/home/en.yaml              component groups (title, icon, desc, url)
  content/case/*/index.md        featured cases (case_featured, case_group,
                                 weight, site_url, tags, featured.webp)

Outputs go to static/readme/ and are served from https://oink.pgsty.com/readme/.
With --readme, the generated blocks between the README's
<!-- readme-cards:NAME --> markers are rewritten in place.

  python3 scripts/readme-cards.py [--theme ../oink] [--readme ../oink/README.md]

Requires Python with PyYAML, Pillow (WebP), and fontTools (with brotli).
"""
import argparse
import base64
import html
import io
import pathlib
import re
import sys

import yaml
from PIL import Image
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

ROOT = pathlib.Path(__file__).resolve().parents[1]
SITE_URL = 'https://oink.pgsty.com/'
PUBLIC = SITE_URL + 'readme/'


def ntos(v):
    t = f'{v:.1f}'.rstrip('0').rstrip('.')
    return '0' if t in ('-0', '') else t


class Face:
    """A font that measures text and turns it into one SVG path."""

    def __init__(self, font):
        self.cmap = font.getBestCmap()
        self.glyphs = font.getGlyphSet()
        self.upem = font['head'].unitsPerEm
        self.hmtx = font['hmtx']

    def glyph(self, ch):
        return self.cmap.get(ord(ch), self.cmap[ord('?')])

    def width(self, text, size):
        return sum(self.hmtx[self.glyph(c)][0] for c in text) * size / self.upem

    def path(self, text, size, x, y):
        s = size / self.upem
        pen = SVGPathPen(self.glyphs, ntos=ntos)
        cx = x
        for c in text:
            g = self.glyph(c)
            self.glyphs[g].draw(TransformPen(pen, (s, 0, 0, -s, cx, y)))
            cx += self.hmtx[g][0] * s
        return pen.getCommands()


class Fonts:
    def __init__(self, theme):
        wf = theme / 'static' / 'webfonts'
        sans = wf / 'ibm-plex-sans' / 'ibm-plex-sans-latin-wght-normal.woff2'
        self.regular = Face(instancer.instantiateVariableFont(TTFont(sans), {'wght': 400}))
        self.semibold = Face(instancer.instantiateVariableFont(TTFont(sans), {'wght': 600}))
        self.mono = Face(TTFont(wf / 'brand' / 'ibm-plex-mono-latin-400-normal.woff2'))
        self.icons = Face(TTFont(wf / 'fa-solid-900.woff2'))
        css = (theme / 'assets/third_party/Font-Awesome/css/fontawesome.css').read_text()
        self.icon_codes = {}
        for selectors, code in re.findall(r'((?:\.fa-[a-z0-9-]+\s*,?\s*)+)\{\s*--fa:\s*"\\([0-9a-f]+)"', css):
            for name in re.findall(r'\.fa-([a-z0-9-]+)', selectors):
                self.icon_codes[name] = int(code, 16)

    def icon(self, cls, box, x, y):
        face = self.icons
        g = face.cmap[self.icon_codes[cls.split()[-1].removeprefix('fa-')]]
        s = box / face.upem
        gx = x + (box - face.hmtx[g][0] * s) / 2
        pen = SVGPathPen(face.glyphs, ntos=ntos)
        face.glyphs[g].draw(TransformPen(pen, (s, 0, 0, -s, gx, y + box * 0.875)))
        return pen.getCommands()


# Primer light and dark tokens, so the cards sit naturally on GitHub.
PALETTE = {
    'light': dict(bg='#f6f8fa', border='#d1d9e0', title='#1f2328', desc='#59636e', codebg='#818b981f'),
    'dark': dict(bg='#151b23', border='#3d444d', title='#f0f6fc', desc='#9198a1', codebg='#656c7633'),
}
ACCENTS = [
    {'light': '#0969da', 'dark': '#4493f8'},
    {'light': '#8250df', 'dark': '#ab7df8'},
    {'light': '#bc4c00', 'dark': '#f0883e'},
]


def component_svg(fonts, item, accent, mode):
    w, h = 300, 88
    p = PALETTE[mode]
    acc = accent[mode]
    chip, cx, cy = 44, 16, (h - 44) / 2
    tx = cx + chip + 14
    out = [
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}" role="img" aria-label="{html.escape(item["title"])}">',
        f'<rect x="0.5" y="0.5" width="{w - 1}" height="{h - 1}" rx="10" fill="{p["bg"]}" stroke="{p["border"]}"/>',
        f'<rect x="{cx}" y="{cy}" width="{chip}" height="{chip}" rx="10" fill="{acc}" fill-opacity="0.13"/>',
        f'<path fill="{acc}" d="{fonts.icon(item["icon"], 20, cx + 12, cy + 12)}"/>',
        f'<path fill="{p["title"]}" d="{fonts.semibold.path(item["title"], 17, tx, 39)}"/>',
    ]
    # `code` spans in the description are set in mono on a tinted pill.
    segs = [(i % 2 == 1, t) for i, t in enumerate(item['desc'].split('`')) if t]

    def face(code, size):
        return (fonts.mono, size * 0.94) if code else (fonts.regular, size)

    size = 12.5
    while sum(f.width(t, s) for code, t in segs for f, s in [face(code, size)]) > w - tx - 14 and size > 10.5:
        size -= 0.25
    x = tx
    for code, t in segs:
        f, s = face(code, size)
        tw = f.width(t, s)
        if code:
            out.append(f'<rect x="{x - 1.5:.1f}" y="{61 - s:.1f}" width="{tw + 3:.1f}" height="{s + 4.5:.1f}" rx="3" fill="{p["codebg"]}"/>')
        out.append(f'<path fill="{p["title"] if code else p["desc"]}" d="{f.path(t, s, x, 61)}"/>')
        x += tw + (1.5 if code else 0)
    out.append('</svg>\n')
    return '\n'.join(out)


def case_svg(fonts, bundle, fm):
    w, h = 400, 225
    raw = Image.open(bundle / 'featured.webp').convert('RGBA')
    # Screenshots are windows on a transparent canvas; keep the opaque window.
    left, top, right, bottom = raw.getchannel('A').point(lambda v: 255 if v > 250 else 0).getbbox()
    raw = raw.crop((left + 10, top + 10, right - 10, bottom - 10))
    shot = Image.new('RGB', raw.size, '#ffffff')
    shot.paste(raw, mask=raw.getchannel('A'))
    tw, th = 640, 360
    scale = max(tw / shot.width, th / shot.height)
    shot = shot.resize((round(shot.width * scale), round(shot.height * scale)), Image.LANCZOS)
    shot = shot.crop(((shot.width - tw) // 2, 0, (shot.width - tw) // 2 + tw, th))
    buf = io.BytesIO()
    shot.save(buf, 'JPEG', quality=78, optimize=True, progressive=True)
    data = base64.b64encode(buf.getvalue()).decode()

    title = fm.get('linkTitle') or fm['title']
    tag = next((t for t in fm.get('tags', []) if t != 'Community'), '')
    title_w = fonts.semibold.width(title, 15)
    tag_w = fonts.regular.width(tag, 12) if tag else 0
    px, ph = 12, 30
    pw = 12 + title_w + (10 + tag_w if tag else 0) + 12
    py = h - 12 - ph
    out = [
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}" role="img" aria-label="{html.escape(title)}">',
        f'<defs><clipPath id="c"><rect width="{w}" height="{h}" rx="12"/></clipPath></defs>',
        '<g clip-path="url(#c)">',
        f'<image width="{w}" height="{h}" preserveAspectRatio="xMidYMin slice" href="data:image/jpeg;base64,{data}"/>',
        f'<rect x="{px}" y="{py}" width="{pw:.1f}" height="{ph}" rx="8" fill="#0d1117" fill-opacity="0.84"/>',
        f'<path fill="#ffffff" d="{fonts.semibold.path(title, 15, px + 12, py + 20)}"/>',
    ]
    if tag:
        out.append(f'<path fill="#ffffff" fill-opacity="0.68" d="{fonts.regular.path(tag, 12, px + 22 + title_w, py + 19.5)}"/>')
    out += [
        '</g>',
        f'<rect x="0.5" y="0.5" width="{w - 1}" height="{h - 1}" rx="11.5" fill="none" stroke="#8c959f" stroke-opacity="0.45"/>',
        '</svg>\n',
    ]
    return '\n'.join(out)


def front_matter(path):
    return yaml.safe_load(path.read_text().split('---', 2)[1])


def build(theme, out):
    fonts = Fonts(theme)
    out.mkdir(parents=True, exist_ok=True)
    written = set()

    def write(name, text):
        (out / name).write_text(text)
        written.add(name)

    home = yaml.safe_load((ROOT / 'data/home/en.yaml').read_text())
    comp = home['components']
    blocks = {}
    lines = [f'**{comp["title"]}.** {comp["text"]}', '']
    for accent, group in zip(ACCENTS * 3, comp['groups']):
        lines += [f'### {group["title"]}', '', '<p align="center">']
        for item in group['items']:
            slug = item['url'].strip('/').split('/')[-1]
            write(f'component-{slug}.svg', component_svg(fonts, item, accent, 'light'))
            write(f'component-{slug}-dark.svg', component_svg(fonts, item, accent, 'dark'))
            alt = html.escape(f'{item["title"]}: {item["desc"].replace("`", "")}')
            lines.append(
                f'<a href="{SITE_URL}{item["url"]}"><picture>'
                f'<source media="(prefers-color-scheme: dark)" srcset="{PUBLIC}component-{slug}-dark.svg">'
                f'<img alt="{alt}" src="{PUBLIC}component-{slug}.svg" width="32%"></picture></a>')
        lines += ['</p>', '']
    blocks['components'] = '\n'.join(lines).rstrip()

    cases, total = [], 0
    for bundle in sorted((ROOT / 'content/case').iterdir()):
        if not (bundle / 'index.md').is_file():
            continue
        total += 1
        fm = front_matter(bundle / 'index.md')
        if fm.get('case_featured') is True:
            cases.append((fm.get('case_group'), fm.get('weight', 0), bundle, fm))
    lines = []
    for group in home['cases']['groups']:
        lines += [f'### {group["title"]}', '', '<p align="center">']
        for _, _, bundle, fm in sorted((c for c in cases if c[0] == group['key']), key=lambda c: c[1]):
            write(f'case-{bundle.name}.svg', case_svg(fonts, bundle, fm))
            alt = html.escape(fm.get('linkTitle') or fm['title'])
            lines.append(f'<a href="{fm["site_url"]}"><img alt="{alt}" src="{PUBLIC}case-{bundle.name}.svg" width="32%"></a>')
        lines += ['</p>', '']
    lines.append(f'[Browse all {total} case studies]({SITE_URL}case/) · '
                 f'[Find a reference site by shape]({SITE_URL}docs/about/showcase/)')
    blocks['cases'] = '\n'.join(lines)

    for stale in out.glob('*.svg'):
        if stale.name not in written:
            stale.unlink()
    return blocks, len(written)


def update_readme(path, blocks):
    text = path.read_text()
    for name, body in blocks.items():
        pattern = re.compile(rf'(<!-- readme-cards:{name} -->\n)(?:.*?\n)?(<!-- /readme-cards:{name} -->)', re.S)
        if not pattern.search(text):
            sys.exit(f'{path}: missing <!-- readme-cards:{name} --> markers')
        text = pattern.sub(lambda m: m.group(1) + body + '\n' + m.group(2), text)
    path.write_text(text)


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--theme', type=pathlib.Path, default=ROOT.parent / 'oink', help='OINK theme checkout (fonts and icons)')
    ap.add_argument('--out', type=pathlib.Path, default=ROOT / 'static' / 'readme', help='output directory')
    ap.add_argument('--readme', type=pathlib.Path, help='README whose readme-cards blocks to rewrite')
    args = ap.parse_args()
    blocks, count = build(args.theme.resolve(), args.out)
    if args.readme:
        update_readme(args.readme, blocks)
    else:
        for name, body in blocks.items():
            print(f'<!-- readme-cards:{name} -->\n{body}\n<!-- /readme-cards:{name} -->\n')
    print(f'{count} cards in {args.out}', file=sys.stderr)


if __name__ == '__main__':
    main()
