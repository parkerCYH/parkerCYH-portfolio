import { test, expect, type Browser, type TestInfo } from '@playwright/test';
import { writeFileSync } from 'node:fs';

const baseline = process.env.BASELINE_URL;
const candidate = process.env.CANDIDATE_URL;

const locales = ['zh-TW', 'en', 'ja'];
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
const paths = [
    ...locales.flatMap((locale) => pages.map((path) => `/${locale}${path}`)),
    '/zh-TW/blog/rag-on-free-plans',
    '/en/blog/rag-on-free-plans',
];
const placeholder =
    '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="200"><rect width="400" height="200" fill="#ccc"/></svg>';

async function capture(browser: Browser, url: string, width: number, testInfo: TestInfo) {
    const context = await browser.newContext({
        ...testInfo.project.use,
        viewport: { width, height: 800 },
        reducedMotion: 'reduce',
    });
    await context.route(/placehold\.co/, (route) =>
        route.fulfill({ contentType: 'image/svg+xml', body: placeholder }),
    );
    const page = await context.newPage();
    const response = await page.goto(url, { waitUntil: 'networkidle' });
    expect(response!.status()).toBe(200);
    await page.evaluate(async () => {
        for (let top = 0; top < document.body.scrollHeight; top += window.innerHeight) {
            window.scrollTo(0, top);
            await new Promise((resolve) => setTimeout(resolve, 50));
        }
        window.scrollTo(0, 0);
        await document.fonts.ready;
    });
    await page.waitForLoadState('networkidle');
    const image = await page.screenshot({ fullPage: true, animations: 'disabled' });
    await context.close();
    return image;
}

for (const path of paths) {
    for (const width of [1280, 375]) {
        test(`${path} ${width}px 兩版逐像素相同`, async ({ browser }, testInfo) => {
            test.skip(!baseline || !candidate, '要帶 BASELINE_URL 與 CANDIDATE_URL');

            const before = await capture(browser, `${baseline}${path}`, width, testInfo);
            const after = await capture(browser, `${candidate}${path}`, width, testInfo);
            if (!before.equals(after)) {
                for (const [name, body] of Object.entries({ before, after })) {
                    const file = testInfo.outputPath(`${name}.png`);
                    writeFileSync(file, body);
                    await testInfo.attach(name, { path: file, contentType: 'image/png' });
                }
            }

            expect(after.equals(before)).toBe(true);
        });
    }
}
