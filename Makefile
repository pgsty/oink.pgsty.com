.PHONY: browser build check dev manuals-build manuals-full manuals-check manuals-browser serve

theme_dir = ../oink
sibling = GOWORK=off HUGO_MODULE_WORKSPACE=off HUGO_MODULE_REPLACEMENTS='github.com/pgsty/oink -> $(abspath $(theme_dir))'
manuals_config = hugo.yml,manuals/hugo.yml
manuals_public = tmp/manuals/public
manuals_hugo = $(sibling) hugo --config $(manuals_config) --cleanDestinationDir --minify --environment production --printPathWarnings

browser:
	$(sibling) npm run test:browser

build:
	hugo --environment production --cleanDestinationDir --minify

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
	python3 "$(theme_dir)/bin/check-version-links.py" --public $(manuals_public) --base-url https://oink.pgsty.com/
	node scripts/check-rendered-links.mjs $(manuals_public)

manuals-browser: manuals-full
	./node_modules/.bin/playwright test --config playwright.manuals.config.mjs

serve:
	hugo server --environment production --minify --disableFastRender --disableLiveReload

.PHONY: spec spec-build spec-check spec-browser
spec_config = hugo.yml,spaces/hugo.yml
spec_public = tmp/spaces/public
SPEC_PORT ?= 1314

spec:
	$(sibling) hugo server --config $(spec_config) --port $(SPEC_PORT) --noBuildLock --renderToMemory --disableFastRender $(HUGO_SERVER_FLAGS)

spec-build:
	@mkdir -p tmp/spaces
	$(sibling) bash -o pipefail -c 'hugo --environment production --noBuildLock --config $(spec_config) --destination $(spec_public) --cleanDestinationDir --printPathWarnings 2>&1 | tee tmp/spaces/build.log'

spec-check: spec-build
	python3 "$(theme_dir)/bin/check-version-links.py" --public $(spec_public) --build-log tmp/spaces/build.log --base-url https://oink.pgsty.com/
	python3 scripts/check-spaces.py $(spec_public) --build-log tmp/spaces/build.log
	python3 scripts/check-manuals.py $(spec_public) --archives v1.7.0 v1.6.0 --default-language zh
	node scripts/check-rendered-links.mjs $(spec_public)

spec-browser:
	$(sibling) npm run test:spaces
