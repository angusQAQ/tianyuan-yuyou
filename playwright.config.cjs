const { defineConfig, devices } = require('@playwright/test');
const systemChromium = process.env.QA_SYSTEM_CHROMIUM;
const chromium = { browserName: 'chromium', launchOptions: {
  ...(systemChromium ? { executablePath: systemChromium } : {}),
  args: ['--enable-unsafe-swiftshader'],
} };
const projects = [
  { name: 'desktop', use: { ...chromium, viewport: { width: 1366, height: 768 } } },
  { name: 'iphone', use: { ...devices['iPhone 13'], ...chromium, viewport: { width: 390, height: 844 } } },
  { name: 'iphone-small', use: { ...devices['iPhone SE'], ...chromium, viewport: { width: 320, height: 568 } } },
  { name: 'iphone-landscape', use: { ...devices['iPhone 13 landscape'], ...chromium, viewport: { width: 844, height: 390 } } },
  { name: 'safari-iphone', use: { ...devices['iPhone 13'], browserName: 'webkit', viewport: { width: 390, height: 844 } } },
  { name: 'safari-desktop', use: { browserName: 'webkit', viewport: { width: 1366, height: 768 } } },
  { name: 'safari-landscape', use: { ...devices['iPhone 13 landscape'], browserName: 'webkit', viewport: { width: 844, height: 390 } } },
];
module.exports = defineConfig({
  testDir: './tests', testMatch: '**/*.spec.cjs',
  timeout: 180000, expect: { timeout: 8000 }, workers: 2,
  fullyParallel: true, forbidOnly: !!process.env.CI, retries: 0,
  reporter: process.env.GITHUB_ACTIONS
    ? [['github'], ['list'], ['html', { open: 'never' }]]
    : [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: process.env.QA_BASE_URL || 'http://127.0.0.1:3000/',
    reducedMotion: 'reduce',
    actionTimeout: 10000,
    trace: { mode: 'retain-on-failure', screenshots: false, snapshots: true },
    screenshot: 'only-on-failure',
  },
  projects: process.env.QA_CHROMIUM_ONLY ? projects.filter(p => !p.name.startsWith('safari')) : projects,
  ...(!process.env.QA_BASE_URL ? { webServer: {
    command: 'python3 -m http.server 3000 --bind 127.0.0.1',
    url: 'http://127.0.0.1:3000/', reuseExistingServer: !process.env.CI,
  } } : {}),
});
