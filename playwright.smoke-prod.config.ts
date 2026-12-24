import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
    testDir: './tests/production',
    fullyParallel: false,

    use: {
        baseURL: process.env.SMOKE_BASE_URL ?? 'https://parker-cyh-portfolio.vercel.app',
        locale: 'zh-TW',
        trace: 'retain-on-failure',
    },

    projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
