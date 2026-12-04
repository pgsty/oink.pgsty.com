# Archived manuals

This directory keeps the reviewed bilingual OINK user manuals for v0.1 through
v1.7. They came from the `OINK-manuals-v0.1-to-v1.7.tar.gz` handoff (SHA-256
`8f12a814df9c7583c8fec3e67106fde83fa0abf96e66ffcb1d45dfa1869c26b7`) and were
published from `manuals/` until the site moved to native versions in
`content/`. Hugo does not read this directory. Do not edit the manuscripts.

| Path | Contents |
| --- | --- |
| `sources.tsv` | Manuscript commit, install reference, page-pair count and route digest for each edition, v0.1.0 through v1.8.0 |
| `editions/` | Manual pages. `vA.B.C/` belongs to one edition; `vA.B.C--vX.Y.Z/` holds files shared byte-for-byte by every edition in that range |
| `homes/`, `home-data/` | Each edition's home page and its landing data |
| `includes/`, `static/` | Snippets, images, recordings and agent skills the manuals reference |
| `hugo.yml`, `layouts/`, `catalog/` | The configuration, template overrides and version directory that rendered them |

The v1.8 manual, home page and landing data now publish from `content/v1.8/`
and `data/home/v1.8/`; its row in `sources.tsv` records their manuscript.

To publish an older edition again, assemble its `editions/` directories (the
edition's own and every range that includes it) and its `homes/` entry into
`content/vX.Y/`, put its `home-data/` files in `data/home/vX.Y/`, and declare
it in `hugo.yml` as the site README describes. `hugo.yml` here shows how each
edition's `includes/`, `static/` files and per-edition parameters were wired.
