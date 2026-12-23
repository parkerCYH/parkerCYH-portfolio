import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
    testDir: './tests/published',
    fullyParallel: false,

    use: {
        baseURL: 'http://localhost:3100',
        locale: 'zh-TW',
        trace: 'on-first-retry',
    },

    webServer: {
        command: 'pnpm build && pnpm start -p 3100',
        url: 'http://localhost:3100',
        reuseExistingServer: false,
        timeout: 300_000,
    },

    projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
