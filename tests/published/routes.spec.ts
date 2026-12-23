import { test, expect } from '@playwright/test';

test('打根路徑會轉到有語言的網址', async ({ request }) => {
    const response = await request.get('/', {
        maxRedirects: 0,
        headers: { 'accept-language': 'zh-TW' },
    });

    expect(response.status()).toBe(307);
    expect(response.headers().location).toBe('/zh-TW');
});

for (const locale of ['zh-TW', 'en', 'ja']) {
    test(`/${locale} 直接回 200`, async ({ request }) => {
        const response = await request.get(`/${locale}`, { maxRedirects: 0 });

        expect(response.status()).toBe(200);
    });
}

test('/en/blog/not-exist 回 404', async ({ request }) => {
    const response = await request.get('/en/blog/not-exist', { maxRedirects: 0 });

    expect(response.status()).toBe(404);
});

test('聯絡表單 API 路由還在,只收 POST', async ({ request }) => {
    const response = await request.get('/api/contact', { maxRedirects: 0 });

    expect(response.status()).toBe(405);
});
