import { test, expect, type APIRequestContext } from '@playwright/test';
import { randomUUID } from 'node:crypto';

async function registerAndLogin(request: APIRequestContext, prefix: string) {
  const email = `${prefix}-${randomUUID()}@example.com`;
  const password = 'Passw0rd!123';
  const reg = await request.post('/api/Users', { data: { email, password, passwordRepeat: password } });
  expect(reg.status(), 'registration').toBe(201);
  const login = await request.post('/rest/user/login', { data: { email, password } });
  expect(login.status(), 'login').toBe(200);
  const token = (await login.json()).authentication.token as string;
  return { email, password, token };
}

test.describe('Change password', () => {
  // Verified manually (2026-12-21): GET /rest/user/change-password without the 'current' parameter returned 200,
  // so the server changes the password without checking the old one. A state-changing GET is also a CSRF risk.
  test.fail('FINDING: password can be changed without the current password', async ({ request }) => {
    const user = await registerAndLogin(request, 'chpwd');
    const auth = { Authorization: `Bearer ${user.token}` };

    // Positive control: a change WITH the correct current password works (endpoint and token are fine).
    const withCurrent = await request.get(
      `/rest/user/change-password?current=${user.password}&new=NewPass1!&repeat=NewPass1!`,
      { headers: auth },
    );
    expect(withCurrent.status(), 'change with current password').toBe(200);

    // The real check: without 'current', the change must be refused.
    const withoutCurrent = await request.get(
      '/rest/user/change-password?new=Hacked1!&repeat=Hacked1!',
      { headers: auth },
    );
    expect(withoutCurrent.status(), 'change without current password should be denied').toBeGreaterThanOrEqual(400);
  });
});