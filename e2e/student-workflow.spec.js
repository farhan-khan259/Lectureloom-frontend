import { test, expect } from '@playwright/test';

test('student can register, complete onboarding, and create a course', async ({ page }) => {
  const email = `e2e-${Date.now()}@example.test`;
  await page.goto('/register');
  await page.getByLabel('Full name').fill('E2E Student');
  await page.getByLabel('Email address').fill(email);
  await page.getByLabel('Password').fill('safe-e2e-password-2026');
  await page.getByRole('button', { name: 'Create your workspace' }).click();
  await expect(page).toHaveURL(/\/onboarding$/);
  await page.getByRole('button', { name: /explore first/i }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto('/courses/new');
  await page.getByLabel('Course name').fill('Browser Verification');
  await page.getByLabel('Course code').fill('E2E-101');
  await page.getByLabel('Instructor (optional)').fill('Test Instructor');
  await page.getByLabel('Semester (optional)').fill('Fall 2026');
  await page.getByRole('button', { name: 'Create course' }).click();
  await expect(page.getByRole('heading', { name: 'Browser Verification' })).toBeVisible();
  await expect(page.getByText('Test Instructor')).toBeVisible();
});
