import { test, expect } from '@playwright/test';

test('student reviews compact-generated material and receives server-side quiz scoring', async ({ page }) => {
  const email = process.env.E2E_STUDY_EMAIL;
  const lectureId = process.env.E2E_STUDY_LECTURE_ID;
  test.skip(!email || !lectureId, 'Requires the completed live-processing test account.');
  await page.goto('/login');
  await page.getByLabel('Email address').fill(email);
  await page.getByLabel('Password').fill('safe-live-e2e-password-2026');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto(`/lectures/${lectureId}?tab=flashcards`);
  await expect(page.getByRole('button', { name: 'Reveal answer' })).toBeVisible();
  await page.getByRole('button', { name: 'Reveal answer' }).click();
  await page.getByRole('button', { name: /Know it/i }).click();
  await page.getByRole('tab', { name: 'quiz' }).click();
  await page.getByRole('link', { name: /Start 5-question quiz/i }).click();
  await page.locator('input[type=radio]').first().check();
  await page.getByRole('button', { name: 'Submit quiz' }).first().click();
  await page.getByRole('button', { name: 'Submit answers' }).click();
  await expect(page.getByText('YOUR SCORE')).toBeVisible();
  await expect(page.getByText('Why this is correct').first()).toBeVisible();
});
