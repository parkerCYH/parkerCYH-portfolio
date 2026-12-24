import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

const site = 'https://parker-cyh-portfolio.vercel.app';
const slug = 'rag-on-free-plans';
const versions = ['zh-TW', 'en'];

function readTitle(locale: string) {
    const source = readFileSync(`content/blog/${slug}.${locale}.mdx`, 'utf8');
    return source.match(/^title: (.*)$/m)![1].replace(/^"(.*)"$/, '$1');
}

for (const locale of versions) {
    test(`/${locale}/blog 回 200、列出第一篇文章,點進去看得到內文、程式碼與表格`, async ({
        page,
    }) => {
        const title = readTitle(locale);
        const response = await page.goto(`/${locale}/blog`);
        expect(response!.status()).toBe(200);

        await page.getByRole('link', { name: title, exact: true }).click();
        await expect(page).toHaveURL(new RegExp(`/${locale}/blog/${slug}$`));

        const article = page.getByRole('article');
        await expect(article.getByRole('heading', { level: 1 })).toHaveText(title);
        await expect(article.getByRole('heading', { level: 2 }).first()).toBeVisible();
        await expect(article.locator('p').first()).toHaveText(/\S{2,}/);
        await expect(article.locator('pre code').first()).toBeVisible();
        await expect(article.locator('pre code').first()).toHaveText(/\S/);
        await expect(article.getByRole('table').first()).toBeVisible();
        await expect(article.getByRole('table').first().locator('tbody tr').first()).toHaveText(
            /\S/,
        );
    });
}

test('/ja/blog 回 200,顯示沒有文章的提示句', async ({ page }) => {
    const response = await page.goto('/ja/blog');
    expect(response!.status()).toBe(200);

    await expect(page.getByText('この言語の記事はまだありません')).toBeVisible();
    await expect(page.locator(`a[href*="/blog/${slug}"]`)).toHaveCount(0);
});

test('/en/blog/not-exist 回 404', async ({ request }) => {
    const response = await request.get('/en/blog/not-exist', { maxRedirects: 0 });

    expect(response.status()).toBe(404);
});

test('/sitemap.xml 回 200,裡面有這篇文章的兩個網址', async ({ request }) => {
    const response = await request.get('/sitemap.xml', { maxRedirects: 0 });
    expect(response.status()).toBe(200);

    const urls = [...(await response.text()).matchAll(/<loc>(.*?)<\/loc>/g)].map(
        (match) => match[1],
    );
    for (const locale of versions) {
        expect(urls).toContain(`${site}/${locale}/blog/${slug}`);
    }
});

for (const path of ['/en', '/en/about', '/en/projects', '/en/contact']) {
    test(`${path} 回 200`, async ({ request }) => {
        const response = await request.get(path, { maxRedirects: 0 });

        expect(response.status()).toBe(200);
    });
}
