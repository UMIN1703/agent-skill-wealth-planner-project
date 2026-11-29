import { defineConfig, devices } from '@playwright/test';

// a11y/visual QA — รันกับ production (หน้าสาธารณะ/เดโม ที่ไม่ redirect ไป login)
export default defineConfig({
  testDir: './e2e',
  timeout: 45_000,
  reporter: 'list',
  use: {
    baseURL: process.env.PW_BASE ?? 'https://wealthplaner.pages.dev',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
