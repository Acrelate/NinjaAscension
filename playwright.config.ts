import { defineConfig } from '@playwright/test'
const baseURL = process.env.GAME_URL || 'http://127.0.0.1:4173/'
const chrome = { launchOptions: { executablePath: process.env.CHROME_PATH } }
const desktop = { width: 1440, height: 900 },
  phone = { width: 390, height: 844 }
export default defineConfig({
  testDir: './tests/browser',
  workers: 2,
  timeout: 45000,
  webServer: process.env.GAME_URL
    ? undefined
    : {
        command: 'npm run preview -- --host 127.0.0.1 --strictPort',
        url: baseURL,
      },
  use: { baseURL, screenshot: 'only-on-failure' },
  projects: [
    { name: 'desktop', use: { viewport: desktop, ...chrome } },
    {
      name: 'phone',
      use: { viewport: phone, hasTouch: true, isMobile: true, ...chrome },
    },
    {
      name: 'webkit',
      use: {
        browserName: 'webkit',
        viewport: phone,
        hasTouch: true,
        isMobile: true,
      },
    },
    {
      name: 'firefox',
      use: { browserName: 'firefox', viewport: desktop },
    },
  ],
})
