import { defineConfig, devices } from '@playwright/test';

// QA MODULE TIER: the /qa/* module (QC, EQA schemes and cycles, QI, QMS).
//
// It first shipped on the `demo-png` branch and this config pointed at pngdemo, which no longer
// resolves. The module is on `develop` now, so this tier targets what the rest of the suite does:
// testing by default, the develop stack on CI. Each project still opens with a canary that fails
// when the target does not serve /qa/*.
//
// AUTH_STATE_FILE keeps another instance's session in its own file. Reusing a storageState
// captured against another host does not error; it silently measures a logged-OUT app, where
// every route answers 200 and issues no data calls.
const BASE = process.env.BASE ?? 'https://testing.openelis-global.org';
const ADMIN_STATE = process.env.AUTH_STATE_FILE ?? '.auth/user.json';

export default defineConfig({
  testDir: '.',
  timeout: 120_000,
  expect: { timeout: 25_000 },
  retries: 0,
  workers: 1,
  fullyParallel: false,
  reporter: [['line'], ['html', { open: 'never' }]],
  use: { ...devices['Desktop Chrome'], locale: 'en-US', extraHTTPHeaders: { 'Accept-Language': 'en-US' }, baseURL: BASE, launchOptions: process.env.PW_CHROME ? { executablePath: process.env.PW_CHROME } : {},
    headless: true, ignoreHTTPSErrors: true },
  projects: [
    // ANCHORED. `/auth\.setup\.ts/` is unanchored and therefore also matches
    // `analyzer-auth.setup.ts`, which authenticates against a DIFFERENT instance
    // (analyzers.openelis-global.org) with its own credentials. Every run of this
    // config then waited on that instance before touching its own target, and
    // when the analyzers box is unreachable the whole suite stalls in setup with
    // nothing to show for it — observed 2026-09-22, twice, at 180s.
    {
      name: 'setup',
      testMatch: /(^|\/)auth\.setup\.ts$/,
      timeout: Number(process.env.PW_SETUP_TIMEOUT ?? 120_000),
    },
    {
      name: 'qa-surfaces',
      testMatch: /tests\/qa\/qa-surfaces\.spec\.ts/,
      dependencies: ['setup'],
      use: { storageState: ADMIN_STATE },
    },
    {
      name: 'qa-contracts',
      testMatch: /tests\/qa\/qa-contracts\.spec\.ts/,
      dependencies: ['setup'],
      use: { storageState: ADMIN_STATE },
    },
    {
      name: 'eqa-cycle-lifecycle',
      testMatch: /tests\/qa\/eqa-cycle-lifecycle\.spec\.ts/,
      dependencies: ['setup'],
      use: { storageState: ADMIN_STATE },
    },
  ],
});
