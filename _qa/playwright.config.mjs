import { defineConfig } from '@playwright/test';

const systemChromium = process.env.CASTLE_CHROMIUM;
const defaultURL = 'http://127.0.0.1:4173/castle-photography-web/';

export default defineConfig({
  testDir: '.',
  testMatch: ['**/current-site.spec.mjs', '**/security.spec.mjs'], // site.spec.mjs targets the previous redesign; retained for historical comparison.
  fullyParallel: true,
  workers: 3,
  use: {
    baseURL: process.env.CASTLE_URL || defaultURL,
    viewport: { width: 390, height: 844 },
    colorScheme: 'dark',
    reducedMotion: 'reduce',
    trace: 'retain-on-failure'
  },
  projects: [
    {
      name: 'chromium',
      use: {
        browserName: 'chromium',
        launchOptions: {
          executablePath: systemChromium,
          args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']
        }
      }
    },
    { name: 'firefox', use: { browserName: 'firefox' } },
    { name: 'webkit', use: { browserName: 'webkit', launchOptions: { executablePath: process.env.CASTLE_WEBKIT } } }
  ],
  webServer: process.env.CASTLE_URL ? undefined : {
    command: 'node serve.mjs',
    url: defaultURL,
    reuseExistingServer: false
  }
});
