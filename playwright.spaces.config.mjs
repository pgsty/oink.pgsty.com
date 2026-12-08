import config from './playwright.config.mjs';

const baseURL = 'http://127.0.0.1:4188';
export default {
  ...config,
  testMatch: 'spaces.spec.mjs',
  testIgnore: [],
  outputDir: 'tmp/spaces/browser-results',
  use: { ...config.use, baseURL },
  webServer: {
    command: 'hugo server --config hugo.yml,tests/fixtures/ribbons.yml,spaces/hugo.yml --renderToMemory --bind 127.0.0.1 --port 4188 --noBuildLock --disableLiveReload --watch=false',
    url: baseURL,
    reuseExistingServer: false,
    timeout: 120_000,
  },
};
