import { test, expect, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';

const readForm = (locale: string) =>
    JSON.parse(readFileSync(`messages/${locale}.json`, 'utf8')).contact.form;

async function interceptContact(page: Page, status: number) {
    const requests: unknown[] = [];
    await page.route('**/api/contact', async (route) => {
        requests.push(route.request().postDataJSON());
        await route.fulfill({ status, json: status === 200 ? { success: true } : { error: 'x' } });
    });
    return requests;
}

const values = {
    name: 'Tester',
    subject: 'Hello',
    email: 'tester@example.com',
    message: 'This is a test message.',
};

async function fillAndSubmit(page: Page, form: Record<string, string>) {
    await page.getByLabel(form.nameLabel).fill(values.name);
    await page.getByLabel(form.subjectLabel).fill(values.subject);
    await page.getByLabel(form.emailLabel).fill(values.email);
    await page.getByLabel(form.messageLabel).fill(values.message);
    await page.getByRole('button', { name: form.submitButton }).click();
}

test('空白送出顯示錯誤且不送出請求', async ({ page }) => {
    const requests = await interceptContact(page, 200);
    await page.goto('/en/contact', { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: 'Send Message' }).click();
    await expect(page.getByText('Name must be at least 2 characters')).toBeVisible();
    await expect(page.locator('form [aria-invalid="true"]')).toHaveCount(4);
    expect(requests).toHaveLength(0);
});

for (const locale of ['en', 'zh-TW', 'ja']) {
    for (const [status, key] of [
        [200, 'successAlert'],
        [500, 'errorAlert'],
    ] as const) {
        test(`${locale} 填好送出,回應 ${status} 時顯示 ${key}`, async ({ page }) => {
            const form = readForm(locale);
            const requests = await interceptContact(page, status);
            await page.goto(`/${locale}/contact`, { waitUntil: 'networkidle' });
            const dialog = page.waitForEvent('dialog');
            const submitted = fillAndSubmit(page, form);
            const alert = await dialog;
            expect(alert.message()).toBe(form[key]);
            await alert.accept();
            await submitted;
            expect(requests).toEqual([values]);
        });
    }
}
