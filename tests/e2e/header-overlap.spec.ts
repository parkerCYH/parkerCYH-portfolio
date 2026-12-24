import { test, expect, type Page } from '@playwright/test';

const locales = ['zh-TW', 'en', 'ja'];

async function measure(page: Page, path: string, width: number) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    const header = await page.locator('header').first().boundingBox();
    const title = await page.locator('main :is(h1, h2, h3)').first().boundingBox();
    expect(header).not.toBeNull();
    expect(title).not.toBeNull();
    return { headerBottom: header!.y + header!.height, titleTop: title!.y };
}

for (const locale of locales) {
    for (const width of [320, 375, 639]) {
        test(`${locale} 聯絡頁 ${width}px 標題與頁首相距至少 16px`, async ({ page }) => {
            const { headerBottom, titleTop } = await measure(page, `/${locale}/contact`, width);
            expect(titleTop - headerBottom).toBeGreaterThanOrEqual(16);
        });
    }

    for (const width of [640, 1280]) {
        test(`${locale} 聯絡頁 ${width}px 標題維持在 80px`, async ({ page }) => {
            const { headerBottom, titleTop } = await measure(page, `/${locale}/contact`, width);
            expect(titleTop).toBe(80);
            expect(titleTop).toBeGreaterThanOrEqual(headerBottom);
        });
    }

    for (const path of ['', '/blog', '/about', '/projects']) {
        for (const width of [375, 1280]) {
            test(`${locale}${path} ${width}px 第一個標題不被頁首蓋住`, async ({ page }) => {
                const { headerBottom, titleTop } = await measure(page, `/${locale}${path}`, width);
                expect(titleTop).toBeGreaterThanOrEqual(headerBottom);
            });
        }
    }
}
