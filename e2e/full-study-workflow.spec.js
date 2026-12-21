import path from 'node:path';
import { test, expect } from '@playwright/test';

test.setTimeout(20 * 60 * 1000);

test('student processes an authorized lecture and studies generated material', async ({ page }) => {
  const email = `live-e2e-${Date.now()}@example.test`;
  await page.goto('/register');
  await page.getByLabel('Full name').fill('Live E2E Student');
  await page.getByLabel('Email address').fill(email);
  await page.getByLabel('Password').fill('safe-live-e2e-password-2026');
  await page.getByRole('button', { name: 'Create your workspace' }).click();
  await page.getByRole('button', { name: /explore first/i }).click();
  await page.goto('/courses/new');
  await page.getByLabel('Course name').fill('Authorized Lecture Verification');
  await page.getByLabel('Course code').fill('LIVE-101');
  await page.getByRole('button', { name: 'Create course' }).click();
  await page.getByRole('link', { name: /Upload lecture/i }).click();
  await page.locator('input[type=file]').setInputFiles(path.resolve('../documentation/sample-lecture.mp3'));
  await page.getByLabel('Lecture title').fill('Authorized Sample Lecture');
  await page.getByRole('button', { name: /Upload and process/i }).click();
  await expect(page).toHaveURL(/\/lectures\/[^/]+\/processing$/, { timeout: 30000 });
  await expect(page).toHaveURL(/\/lectures\/[^/]+$/, { timeout: 18 * 60 * 1000 });
  await expect(page.getByRole('heading', { name: 'Transcript' })).toBeVisible({ timeout: 30000 });
  await page.getByRole('button', { name: 'flashcards' }).click();
  await expect(page.getByRole('button', { name: 'Reveal answer' })).toBeVisible();
  await page.getByRole('button', { name: 'Reveal answer' }).click();
  await page.getByRole('button', { name: /Know it/i }).click();
  await page.getByRole('button', { name: 'quiz' }).click();
  await page.getByRole('link', { name: /Start 5-question quiz/i }).click();
  await page.locator('input[type=radio]').first().check();
  await page.getByRole('button', { name: 'Submit quiz' }).first().click();
  await page.getByRole('button', { name: 'Submit answers' }).click();
  await expect(page.getByText('YOUR SCORE')).toBeVisible({ timeout: 30000 });
});
