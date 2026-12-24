import { test, expect } from '@playwright/test';
import '../fixtures/fake-mail-env';
import { POST } from '../../app/api/contact/route';

const realFetch = globalThis.fetch;

test.afterEach(() => {
    globalThis.fetch = realFetch;
});

async function postContact(mailStatus: number, mailBody: object) {
    const mailRequests: string[] = [];
    globalThis.fetch = async (input) => {
        mailRequests.push(String(input));
        return Response.json(mailBody, { status: mailStatus });
    };
    const response = await POST(
        new Request('http://localhost/api/contact', {
            method: 'POST',
            body: JSON.stringify({
                name: 'Tester',
                subject: 'Hello',
                email: 'tester@example.com',
                message: 'This is a test message.',
            }),
        }),
    );
    expect(mailRequests).toEqual(['https://api.resend.com/emails']);
    return { status: response.status, body: await response.json() };
}

test('寄信服務拒絕時回 500,不帶寄信服務的失敗原因', async () => {
    const result = await postContact(401, {
        statusCode: 401,
        name: 'validation_error',
        message: 'API key is invalid',
    });
    expect(result).toEqual({ status: 500, body: { error: 'Failed to send email' } });
});

test('寄信服務成功時回 200 與 success', async () => {
    const result = await postContact(200, { id: 'fake-id' });
    expect(result.status).toBe(200);
    expect(result.body.success).toBe(true);
});
