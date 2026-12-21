import path from 'node:path';
import { test, expect } from '@playwright/test';

test.setTimeout(5 * 60 * 1000);

test('a real no-speech upload reports failure and offers a persistent retry', async ({ page }) => {
  const email = `retry-e2e-${Date.now()}@example.test`;
  await page.goto('/register');
  await page.getByLabel('Full name').fill('Retry Workflow Student');
  await page.getByLabel('Email address').fill(email);
  await page.getByLabel('Password').fill('safe-live-e2e-password-2026');
  await page.getByRole('button', { name: 'Create your workspace' }).click();
  await page.getByRole('button', { name: /explore first/i }).click();
  await page.goto('/courses/new');
  await page.getByLabel('Course name').fill('Failure Recovery');
  await page.getByRole('button', { name: 'Create course' }).click();
  await page.getByRole('link', { name: /Upload lecture/i }).click();
  await page.locator('input[type=file]').setInputFiles(path.resolve('../.runtime/e2e/silence.mp3'));
  await page.getByLabel('Lecture title').fill('No-speech recovery check');
  await page.getByRole('button', { name: /Upload and process/i }).click();
  await expect(page).toHaveURL(/\/processing$/);
  await expect(page.getByText(/No speech was detected/i)).toBeVisible({ timeout: 3 * 60 * 1000 });
  await expect(page.getByRole('button', { name: 'Retry processing' })).toBeVisible();
  await page.reload();
  await expect(page.getByText(/No speech was detected/i)).toBeVisible();
  const retried = page.waitForResponse(response => /\/lectures\/[^/]+\/retry$/.test(response.url()) && response.status() === 202);
  await page.getByRole('button', { name: 'Retry processing' }).click();
  await retried;
  await expect(page.getByRole('heading', { name: 'Turning words into understanding.' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Retry processing' })).toBeVisible({ timeout: 3 * 60 * 1000 });
});
