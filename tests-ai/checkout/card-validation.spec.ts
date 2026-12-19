// spec: specs/05-checkout.md
// seed: tests-ai/seed.spec.ts

import { test, expect } from '@playwright/test';
import {
  APPLE, CARD, addAddressAndContinue, addToBasket, chooseDeliveryAndContinue, fillCardForm, setupLoggedInUser,
  startCheckout,
} from './helper';

test.describe('Checkout', () => {
  test('Card form validation', async ({ page, request }) => {
    await setupLoggedInUser(page, request);
    await addToBasket(page, APPLE);
    await startCheckout(page);
    await addAddressAndContinue(page);
    await chooseDeliveryAndContinue(page, 'Fast Delivery');

    // 1. Expand 'Add new card', fields empty: nothing can be submitted or continued.
    await page.getByRole('button', { name: 'Add new card Add a credit or' }).click();
    const name = page.getByRole('textbox', { name: 'Name' });
    const cardNumber = page.getByRole('spinbutton', { name: 'Card Number' });
    const submit = page.getByRole('button', { name: 'Submit' });
    const continueButton = page.getByRole('button', { name: 'Proceed to review' });
    await expect(submit).toBeDisabled();
    await expect(continueButton).toBeDisabled();
    await expect(page.getByRole('button', { name: /^Pay / })).toBeDisabled();

    // Positive control: a fully valid form can be submitted (so the disabled checks below are meaningful).
    await fillCardForm(page);
    await expect(submit).toBeEnabled();

    // 2. Card number with fewer and with more than 16 digits.
    await cardNumber.fill('411111111111111');
    await expect(page.getByText('15/16')).toBeVisible();
    await expect(submit).toBeDisabled();
    await cardNumber.fill('41111111111111111');
    await expect(page.getByText('17/16')).toBeVisible();
    await expect(submit).toBeDisabled();

    // 3. Valid data except an empty Name.
    await cardNumber.fill(CARD.number);
    await expect(page.getByText('16/16')).toBeVisible();
    await expect(submit).toBeEnabled();
    await name.fill('');
    await name.blur();
    await expect(page.getByText('Please provide a name.')).toBeVisible();
    await expect(submit).toBeDisabled();

    // 4. Saving a valid card is not enough: a saved card must be selected before continuing.
    await name.fill(CARD.name);
    await expect(submit).toBeEnabled();
    await submit.click();
    const cardRow = page.getByRole('row').filter({ hasText: CARD.masked });
    await expect(cardRow).toHaveCount(1);
    await expect(continueButton).toBeDisabled();
    await cardRow.getByRole('radio').click();
    await expect(continueButton).toBeEnabled();
  });
});
