// spec: specs/05-checkout.md
// seed: tests-ai/seed.spec.ts

import { test, expect, type Page } from '@playwright/test';
import {
  APPLE, addAddressAndContinue, addToBasket, dismissBanners, setupLoggedInUser, startCheckout,
} from './helper';

test.describe('Checkout step gating', () => {
  test('Cannot continue without a selection (address, delivery speed)', async ({ page, request }) => {
    await setupLoggedInUser(page, request);
    await addToBasket(page, APPLE);

    // Address page: Continue stays disabled until an address is selected.
    await startCheckout(page);
    await expect(page.getByRole('heading', { name: 'Select an address' })).toBeVisible();
    const addressContinue = page.getByRole('button', { name: 'Continue' });
    await expect(addressContinue).toBeDisabled();
    await addAddressAndContinue(page);

    // Delivery page: Continue stays disabled until a speed is selected, then enables.
    const deliveryContinue = page.getByRole('button', { name: 'Proceed to delivery method selection' });
    await expect(page.getByRole('heading', { name: 'Choose a delivery speed' })).toBeVisible();
    await expect(deliveryContinue).toBeDisabled();
    await page.getByRole('row', { name: /Standard Delivery/ }).getByRole('radio').click();
    await expect(deliveryContinue).toBeEnabled();
  });

  test('Logged-out direct navigation to the address page is denied', async ({ page }) => {
    await dismissBanners(page);
    await addToBasket(page, APPLE);
    await page.goto('/#/address/select');
    await expect(page.getByText('Please login to view this page.')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Select an address' })).toHaveCount(0);
  });

  // Intended behaviour: like the address page, the order summary and payment pages must deny logged-out users.
  // The app renders them (empty "anonymous" summary, payment options). Known finding (inconsistent gating),
  // expected to fail until the app is fixed. Stage 5 follow-up.
  // The setup is identical to the address-page test above, which is the control for it.
  for (const { label, url, content } of [
    { label: 'order summary', url: '/#/order-summary', content: (page: Page) => page.getByRole('button', { name: 'Complete your purchase' }) },
    { label: 'payment', url: '/#/payment/shop', content: (page: Page) => page.getByRole('heading', { name: 'My Payment Options' }) },
  ]) {
    test(`Logged-out direct navigation to the ${label} page is denied`, async ({ page }) => {
      test.fail(true, `Finding: logged-out users can open ${url} (inconsistent with #/address/select)`);
      await dismissBanners(page);
      await addToBasket(page, APPLE);
      await page.goto(url);
      await expect(page.getByText('Please login to view this page.')).toBeVisible();
      // Denied means the page content is not rendered either.
      await expect(content(page)).toHaveCount(0);
    });
  }
});
