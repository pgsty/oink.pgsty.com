.PHONY: browser build check dev serve versions versions-build versions-build-current versions-prepare versions-check

browser:
	GOWORK=off HUGO_MODULE_WORKSPACE=off HUGO_MODULE_REPLACEMENTS='github.com/pgsty/oink -> $(abspath ../oink)' npm run test:browser

build:
	hugo --cleanDestinationDir --minify

check:
	GOWORK=off HUGO_MODULE_WORKSPACE=off HUGO_MODULE_REPLACEMENTS='github.com/pgsty/oink -> $(abspath ../oink)' npm run _test:sibling

dev:
	GOWORK=off HUGO_MODULE_WORKSPACE=off HUGO_MODULE_REPLACEMENTS='github.com/pgsty/oink -> $(abspath ../oink)' hugo server --config hugo.yml --renderToMemory -DFE

serve:
	hugo server --config hugo.yml --environment production --minify --disableFastRender --disableLiveReload

VERSIONS_PORT ?= 1418
VERSIONS_ENV = GOWORK=off HUGO_MODULE_WORKSPACE=off HUGO_MODULE_REPLACEMENTS='github.com/pgsty/oink -> $(abspath ../oink)'
VERSIONS_HUGO = $(VERSIONS_ENV) hugo
VERSIONS_CONFIG = hugo.yml,tmp/versions/hugo.json
VERSIONS_BUILD = $(VERSIONS_HUGO) --config $(VERSIONS_CONFIG) --cleanDestinationDir --environment production --minify --printPathWarnings

versions-prepare:
	python3 scripts/prepare-doc-versions.py

versions: versions-prepare
	$(VERSIONS_HUGO) server --config $(VERSIONS_CONFIG) --baseURL http://127.0.0.1:$(VERSIONS_PORT)/ --bind 127.0.0.1 --port $(VERSIONS_PORT) --renderToMemory --disableFastRender --disableLiveReload --watch=false --noBuildLock

versions-build:
	$(VERSIONS_ENV) python3 -B scripts/prepare-doc-versions.py --build

versions-build-current: versions-prepare
	$(VERSIONS_BUILD) --renderSegments current --destination tmp/versions/public-current

versions-check: versions-build
	python3 -B versions/test_build.py
	python3 versions/check.py
	node scripts/check-rendered-links.mjs tmp/versions/public
