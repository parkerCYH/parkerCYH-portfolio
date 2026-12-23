import { test, expect } from '@playwright/test';

test.describe('Header 語言切換器', () => {
    test('預設語言為繁中：redirect 到 /zh-TW 並顯示繁中內容', async ({ page }) => {
        await page.goto('/');
        await expect(page).toHaveURL(/\/zh-TW/);
        await expect(page.getByRole('heading', { level: 1, name: '嗨，我是' })).toBeVisible();
    });

    test('切換至英文：URL 變 /en 並顯示英文內容', async ({ page }) => {
        await page.goto('/zh-TW');

        await page.getByRole('button', { name: /switch language/i }).click();
        await page.getByRole('menuitem', { name: 'EN' }).click();

        await expect(page).toHaveURL(/\/en/);
        await page.waitForLoadState('networkidle');
        await expect(page.getByRole('heading', { level: 1, name: "Hi, I'm" })).toBeVisible();
    });

    test('切換至日文：URL 變 /ja 並顯示日文內容', async ({ page }) => {
        await page.goto('/zh-TW');

        await page.getByRole('button', { name: /switch language/i }).click();
        await page.getByRole('menuitem', { name: '日本語' }).click();

        await expect(page).toHaveURL(/\/ja/);
        await page.waitForLoadState('networkidle');
        await expect(
            page.getByRole('heading', { level: 1, name: 'こんにちは、私は' }),
        ).toBeVisible();
    });

    test('切換至英文後 <html lang> 屬性為 en', async ({ page }) => {
        await page.goto('/zh-TW');

        await page.getByRole('button', { name: /switch language/i }).click();
        await page.getByRole('menuitem', { name: 'EN' }).click();

        await expect(page).toHaveURL(/\/en/);
        await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    });

    test('直接打開三個語系 <html lang> 分別為 zh-TW、en、ja', async ({ page }) => {
        for (const locale of ['zh-TW', 'en', 'ja']) {
            await page.goto(`/${locale}`);
            await expect(page.locator('html')).toHaveAttribute('lang', locale);
        }
    });

    test('頁內切換 zh-TW 到 en、ja、再回 zh-TW 時 <html lang> 都跟著變', async ({ page }) => {
        await page.goto('/zh-TW');
        const html = page.locator('html');
        const steps = [
            { label: 'EN', locale: 'en' },
            { label: '日本語', locale: 'ja' },
            { label: '繁中', locale: 'zh-TW' },
        ];
        for (const step of steps) {
            await page.getByRole('button', { name: /switch language/i }).click();
            await page.getByRole('menuitem', { name: step.label }).click();
            await expect(page).toHaveURL(new RegExp(`/${step.locale}`));
            await expect(html).toHaveAttribute('lang', step.locale);
        }
    });

    test('直接造訪 /ja 顯示日文內容（不需切換）', async ({ page }) => {
        await page.goto('/ja');
        await expect(
            page.getByRole('heading', { level: 1, name: 'こんにちは、私は' }),
        ).toBeVisible();
    });

    test('在 /zh-TW/about 切換語言後路徑保留為 /en/about', async ({ page }) => {
        await page.goto('/zh-TW/about');

        await page.getByRole('button', { name: /switch language/i }).click();
        await page.getByRole('menuitem', { name: 'EN' }).click();

        await expect(page).toHaveURL(/\/en\/about/);
    });
});
