// Shared helpers for the story 07 (customer feedback) specs.
// Not a spec file: Playwright only runs *.spec.ts.

import { randomUUID } from 'crypto';
import { expect, type Locator, type Page, type Response } from '@playwright/test';

/** Accessible names / locators for the feedback form. */
export function feedbackForm(page: Page) {
  return {
    heading: page.getByRole('heading', { name: 'Customer Feedback' }),
    author: page.getByRole('textbox', { name: 'Field with the name of the author' }),
    comment: page.getByRole('textbox', { name: 'Field for entering the comment or the feedback' }),
    slider: page.getByRole('slider'),
    result: page.getByRole('textbox', { name: 'Field for the result of the CAPTCHA code' }),
    submit: page.getByRole('button', { name: 'Button to send the review' }),
    // The expression is the only <code> element on the page.
    captcha: page.locator('code'),
    // The success text is rendered in more than one node (snackbar + aria-live), so scope it to the snackbar.
    snackbar: page.locator('.mat-mdc-snack-bar-container'),
  };
}

/** Seed steps (same as tests-ai/seed.spec.ts), then open the feedback form. */
export async function openFeedbackForm(page: Page) {
  await page.goto('/');
  await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
  await page.getByRole('button', { name: 'dismiss cookie message' }).click();
  await page.goto('/#/contact');
  await expect(feedbackForm(page).heading).toBeVisible();
  await expect(feedbackForm(page).captcha).toHaveText(/\d/);
}

/**
 * Evaluate a CAPTCHA expression without eval/Function.
 * Supports integers, + - * / and parentheses with normal precedence.
 * Throws on anything else, so an unexpected format fails loudly in every spec.
 */
export function evaluateCaptcha(expression: string): number {
  const tokens = expression.match(/\d+|[-+*/()]|\S/g) ?? [];
  let pos = 0;
  const peek = () => tokens[pos];
  const next = () => tokens[pos++];

  const primary = (): number => {
    const t = next();
    if (t === '(') {
      const v = additive();
      if (next() !== ')') throw new Error(`Unbalanced parentheses in CAPTCHA "${expression}"`);
      return v;
    }
    if (t === '-') return -primary();
    if (t !== undefined && /^\d+$/.test(t)) return Number(t);
    throw new Error(`Unexpected token "${t}" in CAPTCHA "${expression}"`);
  };
  const multiplicative = (): number => {
    let v = primary();
    while (peek() === '*' || peek() === '/') {
      const op = next();
      const r = primary();
      v = op === '*' ? v * r : v / r;
    }
    return v;
  };
  const additive = (): number => {
    let v = multiplicative();
    while (peek() === '+' || peek() === '-') {
      const op = next();
      const r = multiplicative();
      v = op === '+' ? v + r : v - r;
    }
    return v;
  };

  const value = additive();
  if (pos !== tokens.length) throw new Error(`Trailing input in CAPTCHA "${expression}"`);
  return value;
}

/** Read the displayed CAPTCHA expression and return it with its computed answer. */
export async function readCaptcha(page: Page) {
  const captcha = feedbackForm(page).captcha;
  await expect(captcha).toHaveText(/\d/);
  const expression = (await captcha.innerText()).trim();
  return { expression, answer: evaluateCaptcha(expression) };
}

/** Read the CAPTCHA and type the correct answer into Result. Returns the answer. */
export async function solveCaptcha(page: Page): Promise<number> {
  const { answer } = await readCaptcha(page);
  await feedbackForm(page).result.fill(String(answer));
  return answer;
}

/** Fill comment, move the rating up `ratingSteps` times (Submit needs the slider touched) and solve the CAPTCHA. */
export async function fillValidForm(page: Page, comment: string, ratingSteps = 1) {
  const f = feedbackForm(page);
  await f.comment.fill(comment);
  await f.slider.focus();
  for (let i = 0; i < ratingSteps; i++) await f.slider.press('ArrowRight');
  return solveCaptcha(page);
}

export function isFeedbackPost(r: Response) {
  return r.url().includes('/api/Feedbacks') && r.request().method() === 'POST';
}

/** Click Submit and return the POST /api/Feedbacks response. */
export async function submitAndWait(page: Page, submit: Locator) {
  const [response] = await Promise.all([page.waitForResponse(isFeedbackPost), submit.click()]);
  return response;
}

/** Collision-safe unique value (safe with parallel workers and repeated runs). */
export function unique(label: string) {
  return `${label} ${randomUUID().slice(0, 8)}`;
}

/** Number of stored feedback entries whose comment contains `text` (via GET /api/Feedbacks). */
export async function countStored(page: Page, text: string) {
  const res = await page.request.get('/api/Feedbacks');
  const data = (await res.json()).data as { comment: string }[];
  return data.filter((f) => f.comment?.includes(text)).length;
}
