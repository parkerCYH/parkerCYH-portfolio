import { test, expect, type Page } from '@playwright/test';

const menu = [
    ['zh-TW', '技術文章'],
    ['en', 'Blog'],
    ['ja', 'ブログ'],
] as const;

for (const [locale, label] of menu) {
    test(`${locale} 選單有 blog 入口`, async ({ page }) => {
        await page.goto(`/${locale}`);
        await page.getByRole('navigation').getByRole('link', { name: label, exact: true }).click();
        await expect(page).toHaveURL(new RegExp(`/${locale}/blog$`));
    });
}

test('列表頁新的在前,顯示欄位,點標題進文章', async ({ page }) => {
    await page.goto('/zh-TW/blog');
    const items = page.getByRole('main').getByRole('listitem');
    await expect(items.getByRole('heading')).toHaveText(['較新的文章', '較舊的文章', '草稿文章']);
    await expect(items.first()).toContainText('2026年2月1日');
    await expect(items.first()).toContainText('閱讀 1 分鐘');
    await expect(items.first()).toContainText('較新的文章 的摘要');
    await expect(items.first()).toContainText('fixture');
    await page.getByRole('link', { name: '較舊的文章' }).click();
    await expect(page).toHaveURL(/\/zh-TW\/blog\/older-post$/);
});

test('只有 zh-TW 版的文章不在英文版', async ({ page }) => {
    await page.goto('/en/blog');
    await expect(page.getByRole('main').getByRole('heading', { level: 2 })).toHaveText([
        'Older post',
    ]);
    const response = await page.goto('/en/blog/newer-post');
    expect(response?.status()).toBe(404);
});

test('不存在的 slug 回 404', async ({ page }) => {
    const response = await page.goto('/zh-TW/blog/nope');
    expect(response?.status()).toBe(404);
});

test('沒有文章的語言顯示提示句', async ({ page }) => {
    await page.goto('/ja/blog');
    await expect(page.getByText('この言語の記事はまだありません')).toBeVisible();
});

test('文章頁內容完整', async ({ page }) => {
    await page.goto('/zh-TW/blog/older-post');
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1 }).first()).toHaveText('較舊的文章');
    await expect(main).toContainText('2026年1月10日');
    await expect(main).toContainText('2026年3月5日 更新');
    await expect(main).toContainText(/閱讀 \d+ 分鐘/);
    await expect(main).toContainText('fixture');
    await expect(main.getByRole('table')).toBeVisible();
    await expect(
        main.locator('pre code span[style*="--shiki"], pre code span[style*="color"]').first(),
    ).toBeVisible();
    await main.getByRole('link', { name: '回文章列表' }).click();
    await expect(page).toHaveURL(/\/zh-TW\/blog$/);
});

async function headerBottom(page: Page) {
    const box = await page.getByRole('banner').boundingBox();
    return box!.y + box!.height;
}

const anchors = ['level-one-section', 'second-section', 'level-five-section', 'level-six-section'];

for (const width of [1280, 375]) {
    for (const anchor of anchors) {
        test(`${width}px 錨點標題 ${anchor} 沒有被選單蓋住`, async ({ page }) => {
            await page.setViewportSize({ width, height: 700 });
            await page.goto(`/zh-TW/blog/older-post#${anchor}`);
            const heading = page.getByRole('heading', { name: anchor });
            await expect(heading).toBeInViewport();
            expect((await heading.boundingBox())!.y).toBeGreaterThanOrEqual(
                await headerBottom(page),
            );
        });
    }
}

for (const locale of ['zh-TW', 'en', 'ja']) {
    test(`375px ${locale} 不能左右捲動,選單在畫面內`, async ({ page }) => {
        await page.setViewportSize({ width: 375, height: 700 });
        const paths = ['', '/blog', ...(locale === 'ja' ? [] : ['/blog/older-post'])];
        for (const path of paths) {
            await page.goto(`/${locale}${path}`);
            const overflow = await page.evaluate(
                () => document.documentElement.scrollWidth - window.innerWidth,
            );
            expect(overflow, path).toBeLessThanOrEqual(0);
            for (const item of await page.getByRole('banner').locator('a, button').all()) {
                const box = (await item.boundingBox())!;
                expect(box.x, path).toBeGreaterThanOrEqual(0);
                expect(box.x + box.width, path).toBeLessThanOrEqual(375);
            }
            const title = page.getByRole('main').getByRole('heading').first();
            if (path) {
                expect((await title.boundingBox())!.y).toBeGreaterThanOrEqual(
                    await headerBottom(page),
                );
            }
        }
    });
}

test('刪除線與待辦清單有轉成對應元素', async ({ page }) => {
    await page.goto('/zh-TW/blog/older-post');
    const main = page.getByRole('main');
    await expect(main.locator('del')).toHaveText('刪掉的字');
    const boxes = main.getByRole('checkbox');
    await expect(boxes).toHaveCount(2);
    await expect(boxes.first()).toBeChecked();
    await expect(boxes.last()).not.toBeChecked();
});

test('程式碼有一種以上的顏色', async ({ page }) => {
    await page.goto('/zh-TW/blog/older-post');
    const colors = await page
        .locator('pre code span[style*="color"]')
        .evaluateAll((spans) => spans.map((span) => getComputedStyle(span).color));
    expect(new Set(colors).size).toBeGreaterThan(1);
});

test('點標題錨點連結,網址帶上該段錨點', async ({ page }) => {
    await page.goto('/zh-TW/blog/older-post');
    await page.getByRole('link', { name: 'second-section' }).click();
    await expect(page).toHaveURL(/\/zh-TW\/blog\/older-post#second-section$/);
});

test('375px 太寬的程式碼與表格在自己的框裡捲動', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 700 });
    await page.goto('/zh-TW/blog/older-post');
    for (const selector of ['pre', 'table']) {
        const box = page.getByRole('main').locator(selector).first();
        const scrolled = await box.evaluate((element) => {
            element.scrollLeft = element.scrollWidth;
            return element.scrollLeft;
        });
        expect(scrolled, selector).toBeGreaterThan(0);
    }
});

for (const locale of ['zh-TW', 'en', 'ja']) {
    test(`640px ${locale} 單列選單在畫面內`, async ({ page }) => {
        await page.setViewportSize({ width: 640, height: 700 });
        await page.goto(`/${locale}/blog`);
        for (const item of await page.getByRole('banner').locator('a, button').all()) {
            const box = (await item.boundingBox())!;
            expect(box.x).toBeGreaterThanOrEqual(0);
            expect(box.x + box.width).toBeLessThanOrEqual(640);
        }
    });
}

test('sitemap 不列草稿', async ({ request }) => {
    const xml = await (await request.get('/sitemap.xml')).text();
    expect(xml).toContain('/zh-TW/blog/older-post</loc>');
    expect(xml).not.toContain('draft-post');
});

test('英文列表頁的 meta description 用第一人稱', async ({ page }) => {
    await page.goto('/en/blog');

    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
        'content',
        'Technical articles on the choices and trade-offs behind my projects.',
    );
});
