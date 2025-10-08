import { test, expect, Page } from '@playwright/test';

/** ---------- Bootstrapping ---------- **/
const gotoApp = async (page: Page) => {
  await page.goto('http://localhost:9000/'); // ใช้ base URL ของ quasar dev server
  await expect(page.locator('#q-app')).toBeVisible();
  await expect(page.locator('form')).toBeVisible();
};

/** ---------- Locator helpers ---------- **/
const nameInput   = (page: Page) => page.getByLabel('Your name *');
const ageInput    = (page: Page) => page.getByLabel('Your age *');
const submitBtn   = (page: Page) => page.getByRole('button', { name: /submit/i });
const resetBtn    = (page: Page) => page.getByRole('button', { name: /reset/i });
const termsSwitch = (page: Page) => page.getByRole('switch', { name: /i accept/i });

const messagesOf = (page: Page, label: string) =>
  page.locator('.q-field__messages').filter({ hasText: /please|invalid|error/i }).first();

/** ---------- Assertion helpers ---------- **/
const expectNoErrorMessages = async (page: Page) => {
  await expect(page.locator('.q-field__messages').filter({ hasText: /please|invalid|error/i })).toHaveCount(0);
};

const NAME_EMPTY_REGEX = /please type something/i;
const AGE_EMPTY_REGEX  = /please type your age/i;
const AGE_NEG_REGEX    = /please type a real age/i;

test.describe('Quasar Form Input Validation', () => {
  test.beforeEach(async ({ page }) => {
    await gotoApp(page);
  });

  test('should validate name input', async ({ page }) => {
    await nameInput(page).fill('');
    await submitBtn(page).click();
    await expect(messagesOf(page, 'Your name')).toContainText(NAME_EMPTY_REGEX);

    await nameInput(page).fill('thanandon chaingam');
    await submitBtn(page).click();
    await expect(messagesOf(page, 'Your name')).not.toContainText(/please|invalid|error/i);
  });

  test('should validate age input', async ({ page }) => {
    await nameInput(page).fill('thanandon chaingam');

    await ageInput(page).fill('');
    await submitBtn(page).click();
    await expect(messagesOf(page, 'Your age')).toContainText(AGE_EMPTY_REGEX);

    await ageInput(page).fill('-1');
    await submitBtn(page).click();
    await expect(messagesOf(page, 'Your age')).toContainText(AGE_NEG_REGEX);

    await ageInput(page).fill('20');
    await submitBtn(page).click();
    await expect(messagesOf(page, 'Your age')).not.toContainText(/please|invalid|error/i);
  });

  test('should handle terms acceptance', async ({ page }) => {
    await nameInput(page).fill('thanandon chaingam');
    await ageInput(page).fill('20');

    await submitBtn(page).click();
    await expect(termsSwitch(page)).toHaveAttribute('aria-checked', 'false');

    await termsSwitch(page).click();
    await expect(termsSwitch(page)).toHaveAttribute('aria-checked', 'true');
    await submitBtn(page).click();

    await expectNoErrorMessages(page);
  });

  test('should reset form inputs', async ({ page }) => {
    await nameInput(page).fill('John Doe');
    await ageInput(page).fill('25');
    await termsSwitch(page).click();

    await resetBtn(page).click();

    await expect(nameInput(page)).toHaveValue('thanandon chaingam');
    await expect(ageInput(page)).toHaveValue('20');
    await expect(termsSwitch(page)).toHaveAttribute('aria-checked', 'false');
  });
});

// import { test, expect } from '@playwright/test';

// test('has title', async ({ page }) => {
//   await page.goto('https://playwright.dev/');

//   // Expect a title "to contain" a substring.
//   await expect(page).toHaveTitle(/Playwright/);
// });

// test('get started link', async ({ page }) => {
//   await page.goto('https://playwright.dev/');

//   // Click the get started link.
//   await page.getByRole('link', { name: 'Get started' }).click();

//   // Expects page to have a heading with the name of Installation.
//   await expect(page.getByRole('heading', { name: 'Installation' })).toBeVisible();
// });
