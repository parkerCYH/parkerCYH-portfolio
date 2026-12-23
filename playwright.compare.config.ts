import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
    testDir: './tests/compare',
    fullyParallel: true,
    timeout: 90_000,
    use: { locale: 'zh-TW' },
    projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
