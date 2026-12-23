import { test, expect, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';

const site = 'https://parker-cyh-portfolio.vercel.app';
const slug = 'rag-on-free-plans';
const pages = [
    '',
    '/about',
    '/contact',
    '/projects',
    '/projects/deep-dive',
    '/projects/playground',
    '/projects/showcase',
    '/blog',
];
const locales = ['zh-TW', 'en', 'ja'];
const versions = ['zh-TW', 'en'];

function readArticle(locale: string) {
    const source = readFileSync(`content/blog/${slug}.${locale}.mdx`, 'utf8');
    const [, frontmatter, ...body] = source.split(/^---$/m);
    const field = (name: string) =>
        frontmatter.match(new RegExp(`^${name}: (.*)$`, 'm'))![1].replace(/^"(.*)"$/, '$1');
    const text = body.join('---');
    return {
        title: field('title'),
        summary: field('summary'),
        headings: [...text.matchAll(/^## (.*)$/gm)].map((match) => match[1].replace(/`/g, '')),
        lastLine: text.trim().split('\n').at(-1)!,
    };
}

async function readAlternates(page: Page) {
    const links = await page.locator('link[rel="alternate"][hreflang]').all();
    return Object.fromEntries(
        await Promise.all(
            links.map(async (link) => [
                await link.getAttribute('hreflang'),
                await link.getAttribute('href'),
            ]),
        ),
    );
}

const canonical = (page: Page) => page.locator('link[rel="canonical"]');

for (const locale of versions) {
    test(`${locale} 列表頁列出文章,點進去讀得到全文`, async ({ page }) => {
        const article = readArticle(locale);
        await page.goto(`/${locale}/blog`);
        await page.getByRole('link', { name: article.title, exact: true }).click();
        await expect(page).toHaveURL(new RegExp(`/${locale}/blog/${slug}$`));
        const body = page.getByRole('article');
        await expect(body.getByRole('heading', { level: 1 })).toHaveText(article.title);
        await expect(body.getByRole('heading', { level: 2 })).toHaveText(article.headings);
        const plainLastLine = article.lastLine
            .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
            .replace(/^(- |\d+\. )|[`*]/g, '');
        await expect(body).toContainText(plainLastLine);
    });

    test(`${locale} 文章頁的搜尋引擎資料`, async ({ page }) => {
        const article = readArticle(locale);
        const url = `${site}/${locale}/blog/${slug}`;
        const response = await page.goto(`/${locale}/blog/${slug}`);
        await expect(page).toHaveTitle(article.title);
        await expect(page.locator('meta[name="description"]')).toHaveAttribute(
            'content',
            article.summary,
        );
        await expect(canonical(page)).toHaveAttribute('href', url);
        expect(await readAlternates(page)).toEqual({
            'zh-TW': `${site}/zh-TW/blog/${slug}`,
            en: `${site}/en/blog/${slug}`,
        });
        expect(response!.headers().link ?? '').not.toContain('hreflang');
        const data = JSON.parse(
            (await page.locator('script[type="application/ld+json"]').textContent())!,
        );
        expect(data).toMatchObject({
            '@type': 'BlogPosting',
            headline: article.title,
            datePublished: '2026-12-23T00:00:00.000Z',
            url,
        });
    });
}

for (const locale of locales) {
    test(`${locale} 現有頁面與列表頁的 canonical 與語言對照是自己那一頁`, async ({ page }) => {
        for (const path of pages) {
            const response = await page.goto(`/${locale}${path}`);
            await expect(canonical(page)).toHaveAttribute('href', `${site}/${locale}${path}`);
            expect(await readAlternates(page)).toEqual(
                Object.fromEntries(locales.map((value) => [value, `${site}/${value}${path}`])),
            );
            expect(response!.headers().link ?? '').not.toContain('hreflang');
        }
    });
}

test('列表頁有自己的標題與描述', async ({ page }) => {
    await page.goto('/zh-TW/blog');
    await expect(page).toHaveTitle('技術文章');
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /技術文章/);
});

test('sitemap 有現有頁面、三個列表頁與文章的兩個版本', async ({ request }) => {
    const xml = await (await request.get('/sitemap.xml')).text();
    const urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);
    expect(urls.sort()).toEqual(
        [
            ...locales.flatMap((locale) => pages.map((path) => `${site}/${locale}${path}`)),
            ...versions.map((locale) => `${site}/${locale}/blog/${slug}`),
        ].sort(),
    );
});
