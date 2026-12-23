import { test, expect } from '@playwright/test';
import { existsSync } from 'node:fs';

test('next dev 不會在專案裡產生 AGENTS.md', async ({ request }) => {
    expect((await request.get('/en')).status()).toBe(200);

    expect(existsSync('AGENTS.md')).toBe(false);
});
