import { readFileSync } from 'node:fs';
import { test, expect, type Page } from '@playwright/test';

const SITE_URL = 'https://cat-care-hazel.vercel.app/';

const LOCALES = [
    {
        locale: 'zh-TW',
        titles: ['天氣儀表板', '專案名稱 2', 'Cat Care'],
        description:
            '在手機上記錄貓咪的排便、體重、皮下輸液、嘔吐與驗血，和其他照護者共用同一份健康紀錄',
    },
    {
        locale: 'en',
        titles: ['Weather Dashboard', 'Project Name 2', 'Cat Care'],
        description:
            "A phone-friendly app for logging a cat's bowel movements, weight, fluid injections, vomiting and bloodwork, shared with other caregivers",
    },
    {
        locale: 'ja',
        titles: ['気象ダッシュボード', 'プロジェクト名 2', 'Cat Care'],
        description:
            '猫の排便、体重、皮下輸液、嘔吐、血液検査をスマートフォンで記録し、ほかのお世話担当者と共有できるアプリ',
    },
];

const cards = (page: Page) => page.locator('#projects .grid > *');

for (const { locale, titles, description } of LOCALES) {
    const messages = JSON.parse(readFileSync(`messages/${locale}.json`, 'utf8'));

    test.describe(`/${locale} 首頁的精選作品`, () => {
        test.beforeEach(async ({ page }) => {
            await page.goto(`/${locale}`);
        });

        test('三張卡片,第三張是 Cat Care', async ({ page }) => {
            await expect(cards(page)).toHaveCount(3);
            await expect(cards(page).getByRole('heading', { level: 3 })).toHaveText(titles);
            await expect(cards(page).nth(2).getByText(description, { exact: true })).toBeVisible();
            await expect(page.locator('body')).not.toContainText(
                /專案名稱 3|Project Name 3|プロジェクト名 3/,
            );
        });

        test('第三張卡片的圖片、Demo 與 Code 連結', async ({ page }) => {
            const card = cards(page).nth(2);
            await expect(card.getByRole('link', { name: 'Cat Care' })).toHaveAttribute(
                'href',
                SITE_URL,
            );
            await expect(
                card.getByRole('link', { name: messages.projects.demoLabel }),
            ).toHaveAttribute('href', SITE_URL);
            await expect(
                card.getByRole('link', { name: messages.projects.codeLabel }),
            ).toHaveAttribute('href', 'https://github.com/parkerCYH/cat-care');
        });

        test('第三張卡片的圖片是站內檔且載入成功', async ({ page }) => {
            const image = cards(page).nth(2).getByRole('img', { name: 'Cat Care' });
            await image.scrollIntoViewIfNeeded();
            await expect(image).toHaveAttribute('src', /url=%2Fimages%2Fcat-care-snapshot\.jpg/);
            await expect
                .poll(() => image.evaluate((el: HTMLImageElement) => el.naturalWidth))
                .toBeGreaterThan(0);
        });
    });
}
