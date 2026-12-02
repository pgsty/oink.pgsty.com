.PHONY: browser build check dev manuals-build manuals-full manuals-check manuals-browser serve

sibling = GOWORK=off HUGO_MODULE_WORKSPACE=off HUGO_MODULE_REPLACEMENTS='github.com/pgsty/oink -> $(abspath ../oink)'
manuals_config = hugo.yml,manuals/hugo.yml
manuals_public = tmp/manuals/public
manuals_hugo = $(sibling) hugo --config $(manuals_config) --cleanDestinationDir --minify --environment production --printPathWarnings

browser:
	$(sibling) npm run test:browser

build:
	hugo --cleanDestinationDir --minify

check:
	$(sibling) npm run _test:sibling

dev: export EDITION := $(EDITION)
dev:
	$(sibling) hugo server --config $(manuals_config) --renderToMemory -DFE $(if $(EDITION),--renderSegments "$$EDITION" --disableFastRender) $(HUGO_SERVER_FLAGS)

ifneq ($(strip $(EDITION)),)
manuals-build: export EDITION := $(EDITION)
manuals-build:
	$(manuals_hugo) --destination tmp/manuals/edition --renderSegments "$$EDITION"
else
manuals-build: manuals-full
endif

manuals-full:
	$(manuals_hugo) --destination $(manuals_public)

manuals-check: manuals-full
	python3 scripts/check-manuals.py $(manuals_public)
	node scripts/check-rendered-markdown.mjs $(manuals_public)
	python3 ../oink/bin/check-version-links.py --public $(manuals_public) --base-url https://oink.pgsty.com/
	node scripts/check-rendered-links.mjs $(manuals_public)

manuals-browser: manuals-full
	./node_modules/.bin/playwright test --config playwright.manuals.config.mjs

serve:
	hugo server --environment production --minify --disableFastRender --disableLiveReload
