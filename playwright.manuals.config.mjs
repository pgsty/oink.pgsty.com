import config from './playwright.config.mjs';

const baseURL = 'http://127.0.0.1:4178';
export default {
  ...config,
  testDir: './tests/manuals',
  reporter: 'list',
  outputDir: 'tmp/manuals/playwright-results',
  use: { ...config.use, baseURL },
  webServer: {
    command: 'python3 tests/manuals/serve.py tmp/manuals/public',
    url: baseURL,
    reuseExistingServer: false,
  },
};
