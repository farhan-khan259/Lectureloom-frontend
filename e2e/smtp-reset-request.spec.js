import { test, expect } from '@playwright/test';

test('student can request a password-reset email through the deployed frontend', async ({ page }) => {
  const email = process.env.E2E_RESET_EMAIL;
  test.skip(!email, 'Requires a mailbox controlled by the operator.');
  await page.goto('/register');
  await page.getByLabel('Full name').fill('SMTP Reset Verification');
  await page.getByLabel('Email address').fill(email);
  await page.getByLabel('Password').fill('smtp-reset-old-password-2026');
  await page.getByRole('button', { name: 'Create your workspace' }).click();
  await page.goto('/forgot-password');
  await page.getByLabel('Email address').fill(email);
  await page.getByRole('button', { name: 'Send reset link' }).click();
  await expect(page.getByText(/If this email has an account, a reset link has been sent/i)).toBeVisible();
});
