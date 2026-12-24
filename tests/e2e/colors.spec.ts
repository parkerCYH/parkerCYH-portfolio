import { test, expect, type Page } from '@playwright/test';

function themeColor(page: Page, name: string) {
    return page.evaluate((variable) => {
        const probe = document.createElement('div');
        probe.style.color = `hsl(var(--${variable}))`;
        document.body.append(probe);
        const color = getComputedStyle(probe).color;
        probe.remove();
        return color;
    }, name);
}

const contactCta = { 'zh-TW': '/zh-TW/contact', en: '/en/contact', ja: '/ja/contact' };

for (const [locale, href] of Object.entries(contactCta)) {
    test(`${locale} 首頁聯絡我按鈕是深色底、淺色字`, async ({ page }) => {
        await page.goto(`/${locale}`);
        const button = page.locator(`main a[href="${href}"]`);

        await expect(button).toHaveCSS('background-color', await themeColor(page, 'primary'));
        await expect(button).toHaveCSS('color', await themeColor(page, 'primary-foreground'));
    });
}

test('列表頁與文章頁的標籤是淺灰底', async ({ page }) => {
    await page.goto('/zh-TW/blog');
    const tags = page.locator('main span.bg-secondary');
    await expect(tags.first()).toHaveCSS('background-color', await themeColor(page, 'secondary'));

    await page.locator('main a[href*="/blog/"]').first().click();
    await expect(page).toHaveURL(/\/zh-TW\/blog\/.+/);
    await expect(tags.first()).toHaveCSS('background-color', await themeColor(page, 'secondary'));
});

test('聯絡表單送出按鈕是深色底，空白送出顯示紅色錯誤且不寄信', async ({ page }) => {
    const requests: string[] = [];
    await page.route('**/api/contact', (route) => {
        requests.push(route.request().url());
        return route.abort();
    });
    await page.goto('/zh-TW/contact');
    const submit = page.locator('main button[type="submit"]');

    await expect(submit).toHaveCSS('background-color', await themeColor(page, 'primary'));
    await expect(submit).toHaveCSS('color', await themeColor(page, 'primary-foreground'));

    await submit.click();

    const errors = page.locator('main p.text-destructive');
    await expect(errors).toHaveCount(4);
    const destructive = await themeColor(page, 'destructive');
    for (const error of await errors.all()) {
        await expect(error).toHaveCSS('color', destructive);
    }
    expect(requests).toEqual([]);
});

test('外框按鈕滑鼠移上去變淺灰底', async ({ page }) => {
    await page.goto('/zh-TW');
    const button = page.locator('main a[href="/zh-TW/projects"]').first();

    await button.hover();

    await expect(button).toHaveCSS('background-color', await themeColor(page, 'accent'));
});
