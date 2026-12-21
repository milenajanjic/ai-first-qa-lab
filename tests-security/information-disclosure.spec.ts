import { test, expect } from '@playwright/test';

test.describe('Information disclosure without login', () => {
  // Verified manually (2026-12-21, not logged in): the endpoint returns the full app configuration,
  // including geoStalkingMetaSecurityAnswer and geoStalkingVisualSecurityAnswer.
  // Security-question answers are used to reset passwords, so they must never reach an anonymous caller.
  test.fail('FINDING: app configuration exposes security-question answers without login', async ({ request }) => {
    const response = await request.get('/rest/admin/application-configuration');

    // Control: the request reached Juice Shop and got a real answer (not a typo'd 404 that would pass the check below).
    expect([200, 401, 403]).toContain(response.status());

    const body = await response.text();
    expect(body).not.toMatch(/SecurityAnswer/i);
  });

  // Verified manually (2026-12-20, not logged in): /ftp/acquisitions.md is readable and is marked
  // "This document is confidential! Do not distribute!" (planned acquisitions with stock-market impact).
  // Juice Shop confirmed it as the "Confidential Document" challenge.
  test.fail('FINDING: confidential document is readable without login', async ({ request }) => {
    const response = await request.get('/ftp/acquisitions.md');
    const body = await response.text();

    expect(body).not.toContain('This document is confidential');
  });

  // Verified manually (2026-12-20): /ftp shows a directory listing with names, sizes and dates,
  // including incident-support.kdbx (a KeePass database) and backup files.
  test.fail('FINDING: /ftp lists its files', async ({ request }) => {
    const response = await request.get('/ftp');
    const body = await response.text();

    expect(body).not.toMatch(/\.kdbx|\.bak|acquisitions\.md/);
  });

  // Verified manually (2026-12-20/21): both error pages show a full stack trace with framework version,
  // install path, internal file names and line numbers. Juice Shop confirmed it as the "Error Handling" challenge.
  test.fail('FINDING: error responses leak stack traces', async ({ request }) => {
    const errorRequests = ['/ftp/coupons_2013.md.bak', '/redirect?to=https://example.com'];

    for (const url of errorRequests) {
      const response = await request.get(url);

      // Control: this really is an error response, so we are looking at the error page.
      expect(response.status(), `${url} should be an error`).toBeGreaterThanOrEqual(400);

      const body = await response.text();
      expect(body, `${url} must not show internals`).not.toMatch(/node_modules|\.js:\d+:\d+|at Layer\.handle/);
    }
  });
});