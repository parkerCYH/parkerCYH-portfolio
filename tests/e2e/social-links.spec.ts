import { test, expect } from '@playwright/test';

const newTabLinks = [
    { name: 'LinkedIn', href: 'https://www.linkedin.com/in/parker-yunhsiu-cheng-683777a0' },
    { name: 'GitHub', href: 'https://github.com/parkerCYH' },
];

for (const locale of ['zh-TW', 'en', 'ja']) {
    test(`${locale} 首頁社群圖示連結正確`, async ({ page }) => {
        await page.goto(`/${locale}`);
        const main = page.getByRole('main');

        for (const { name, href } of newTabLinks) {
            const link = main.getByRole('link', { name, exact: true });
            await expect(link).toHaveAttribute('href', href);
            await expect(link).toHaveAttribute('target', '_blank');
        }

        await expect(main.getByRole('link', { name: 'Email', exact: true })).toHaveAttribute(
            'href',
            'mailto:fbi0258zzz@gmail.com',
        );
    });
}
