import { test, expect } from '@playwright/test';
import { randomUUID } from 'node:crypto';

test.describe('Server-side validation', () => {
  // Verified manually (2026-12-21): POST /api/Users with a 2-char password returned 201.
  // The registration form enforces 5-40 characters, but the API does not, so the rule is client-side only.
  test.fail('FINDING: API accepts a password shorter than the UI minimum', async ({ request }) => {
    const email = `shortpw-${randomUUID()}@example.com`;
    const response = await request.post('/api/Users', {
      data: { email, password: 'ab', passwordRepeat: 'ab' },
    });

    // The UI requires 5-40 characters; the server should enforce the same.
    expect(response.status(), 'registration with a 2-char password should be rejected').toBeGreaterThanOrEqual(400);
  });
});