import { test, expect, type APIRequestContext } from '@playwright/test';
import { randomUUID } from 'node:crypto';

// Registers a user via the API and logs in, returning the token and basket id (bid) from the login response.
async function registerAndLogin(request: APIRequestContext, prefix: string) {
  const email = `${prefix}-${randomUUID()}@example.com`;
  const password = 'Passw0rd!123';
  const reg = await request.post('/api/Users', { data: { email, password, passwordRepeat: password } });
  expect(reg.status(), 'registration').toBe(201);
  const login = await request.post('/rest/user/login', { data: { email, password } });
  expect(login.status(), 'login').toBe(200);
  const auth = (await login.json()).authentication; // { token, bid, umail }
  return { email, password, token: auth.token as string, bid: auth.bid as number };
}

test.describe('Basket access (IDOR)', () => {
  // Verified manually (2026-12-21): user B (id 284) read user A's basket (/rest/basket/262, owner 282)
  // with B's own token. Basket IDs are small sequential integers, so they are trivially enumerable.
  test.fail("FINDING: a user can read another user's basket by id", async ({ request }) => {
    const userA = await registerAndLogin(request, 'basket-a');
    const userB = await registerAndLogin(request, 'basket-b');

    // Positive control: B can read B's own basket (proves the token and the endpoint work).
    const own = await request.get(`/rest/basket/${userB.bid}`, {
      headers: { Authorization: `Bearer ${userB.token}` },
    });
    expect(own.status(), "B reading B's own basket").toBe(200);

    // A basket is private, so B asking for A's basket must be refused.
    const other = await request.get(`/rest/basket/${userA.bid}`, {
      headers: { Authorization: `Bearer ${userB.token}` },
    });
    expect(other.status(), "B reading A's basket should be denied").toBeGreaterThanOrEqual(400);
  });
});