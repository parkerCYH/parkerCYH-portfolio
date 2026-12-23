import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

const slug = 'rag-on-free-plans';

function readFragments(locale: string) {
    const source = readFileSync(`content/blog/${slug}.${locale}.mdx`, 'utf8');
    const body = source.split(/^---$/m).slice(2).join('---');
    let inCode = false;
    return body.split('\n').flatMap((line) => {
        if (line.startsWith('```')) {
            inCode = !inCode;
            return [];
        }
        if (inCode) return [line];
        if (/^\|[\s:|-]+\|$/.test(line)) return [];
        const text = line
            .replace(/^(#{1,6} |- |\d+\. |> )/, '')
            .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
            .replace(/\*\*|`/g, '');
        return line.startsWith('|') ? text.split('|') : [text];
    });
}

const compact = (text: string) => text.replace(/\s+/g, '');

for (const locale of ['zh-TW', 'en']) {
    test(`${locale} 文章頁依序顯示原稿的每一段文字`, async ({ page }) => {
        await page.goto(`/${locale}/blog/${slug}`);
        const rendered = compact((await page.getByRole('article').textContent())!);
        const fragments = readFragments(locale).map(compact).filter(Boolean);
        expect(fragments.length).toBeGreaterThan(40);
        let cursor = 0;
        for (const fragment of fragments) {
            const found = rendered.indexOf(fragment, cursor);
            expect(found, `缺少或順序不對:${fragment}`).toBeGreaterThanOrEqual(0);
            cursor = found + fragment.length;
        }
    });
}

const listPages = [
    ['zh-TW', '技術文章'],
    ['en', 'Blog'],
    ['ja', 'ブログ'],
];

for (const [locale, title] of listPages) {
    test(`${locale} 列表頁的標題與描述是該語言自己的`, async ({ page }) => {
        const messages = JSON.parse(readFileSync(`messages/${locale}.json`, 'utf8'));
        await page.goto(`/${locale}/blog`);
        await expect(page).toHaveTitle(title);
        await expect(page.locator('meta[name="description"]')).toHaveAttribute(
            'content',
            messages.blog.description,
        );
    });
}
