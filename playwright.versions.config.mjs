import config from './playwright.config.mjs';

const baseURL = 'http://127.0.0.1:4176';
export default {
  ...config,
  testMatch: 'native-versions.spec.mjs',
  testIgnore: [],
  use: { ...config.use, baseURL },
  webServer: {
    command: 'hugo server --config hugo.yml,tests/fixtures/versions.yml --renderToMemory --bind 127.0.0.1 --port 4176 --noBuildLock --disableLiveReload --watch=false',
    url: baseURL,
    reuseExistingServer: false,
    timeout: 120_000,
  },
};
