.PHONY: browser build check dev serve spec spec-build spec-check spec-browser

theme_dir = ../oink
sibling = GOWORK=off HUGO_MODULE_WORKSPACE=off HUGO_MODULE_REPLACEMENTS='github.com/pgsty/oink -> $(abspath $(theme_dir))'

browser:
	$(sibling) npm run test:browser

build:
	hugo --environment production --cleanDestinationDir --minify

check:
	$(sibling) npm run _test:sibling

dev:
	$(sibling) hugo server --renderToMemory -DFE $(HUGO_SERVER_FLAGS)

serve:
	hugo server --environment production --minify --disableFastRender --disableLiveReload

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
	python3 scripts/check-versions.py --public $(spec_public) --default-language zh --no-version-links
	node scripts/check-rendered-links.mjs $(spec_public)

spec-browser:
	$(sibling) npm run test:spaces
