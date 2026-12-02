import { defineConfig } from '@playwright/test';
import { siteURL } from './site-url.mjs';

const systemChromium = process.env.CASTLE_CHROMIUM;

export default defineConfig({
  testDir: '.',
  testMatch: '**/*.spec.mjs',
  fullyParallel: true,
  workers: 3,
  use: {
    baseURL: siteURL,
    locale: 'pt-BR',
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
    url: siteURL,
    reuseExistingServer: false
  }
});
