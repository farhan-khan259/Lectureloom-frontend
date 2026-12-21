import path from 'node:path';
import { test, expect } from '@playwright/test';

test.setTimeout(25 * 60 * 1000);

test('student uploads an authorized MP4 and studies real generated material', async ({ page }) => {
  const email = `video-e2e-${Date.now()}@example.test`;
  const title = `Authorized video workflow ${Date.now()}`;
  const screenshots = path.resolve('../evaluation-results/frontend-e2e');

  await page.goto('/register');
  await page.getByLabel('Full name').fill('Video Workflow Student');
  await page.getByLabel('Email address').fill(email);
  await page.getByLabel('Password').fill('safe-live-e2e-password-2026');
  await page.getByRole('button', { name: 'Create your workspace' }).click();
  await page.getByRole('button', { name: /explore first/i }).click();
  await page.goto('/courses/new');
  await page.getByLabel('Course name').fill('Authorized Video Integration');
  await page.getByLabel('Course code').fill('VIDEO-101');
  await page.getByRole('button', { name: 'Create course' }).click();

  await page.getByRole('link', { name: /Upload lecture/i }).click();
  await page.locator('input[type=file]').setInputFiles(path.resolve('../.runtime/e2e/authorized-sample-lecture.mp4'));
  await page.getByLabel('Lecture title').fill(title);
  await page.getByRole('button', { name: /Upload and process/i }).click();
  await expect(page).toHaveURL(/\/lectures\/[^/]+\/processing$/, { timeout: 30000 });
  const lectureId = /\/lectures\/([^/]+)\/processing/.exec(new URL(page.url()).pathname)?.[1];
  expect(lectureId).toBeTruthy();
  await page.reload();
  await expect(page.locator('.stage-list')).toBeVisible();
  await page.screenshot({ path: path.join(screenshots, 'video-processing.png'), fullPage: true });

  await expect(page).toHaveURL(/\/lectures\/[^/]+$/, { timeout: 23 * 60 * 1000 });
  await expect(page.getByRole('heading', { name: 'Transcript' })).toBeVisible({ timeout: 30000 });
  await expect(page.locator('video[aria-label="Lecture recording"]')).toBeVisible();
  await expect(page.locator('.transcript-segment').nth(1)).toBeVisible();
  await page.locator('.transcript-segment').nth(1).click();
  await expect.poll(() => page.locator('video[aria-label="Lecture recording"]').evaluate(video => video.currentTime)).toBeGreaterThan(0);

  const download = page.waitForEvent('download');
  await page.getByLabel('Download transcript').click();
  await expect((await download).suggestedFilename()).toMatch(/transcript\.txt$/);

  await page.getByRole('tab', { name: 'notes' }).click();
  await expect(page.getByText(/Study notes|Key points/i).first()).toBeVisible();
  await page.getByRole('tab', { name: 'topics' }).click();
  await expect(page.locator('.topic-list button').first()).toBeVisible();
  await page.getByRole('tab', { name: 'flashcards' }).click();
  await page.getByRole('button', { name: 'Reveal answer' }).click();
  await page.getByRole('button', { name: /Know it/i }).click();

  await page.getByRole('tab', { name: 'quiz' }).click();
  await page.getByRole('button', { name: 'Generate new quiz' }).click();
  // A warm compact model can complete regeneration before the browser samples
  // the intermediate route; both routes are valid real lifecycle outcomes.
  await expect(page).toHaveURL(/\/lectures\/[^/]+(?:\/processing)?(?:\?.*)?$/, { timeout: 30000 });
  await expect(page).toHaveURL(/\/lectures\/[^/]+(?:\?.*)?$/, { timeout: 8 * 60 * 1000 });
  await page.goto(`/lectures/${lectureId}?tab=quiz`);
  await page.getByRole('link', { name: /Start 5-question quiz/i }).click();
  await page.locator('input[type=radio]').first().check();
  await page.getByRole('button', { name: 'Submit quiz' }).first().click();
  await page.getByRole('button', { name: 'Submit answers' }).click();
  await expect(page.getByText('YOUR SCORE')).toBeVisible();
  await expect(page.getByText('Why this is correct').first()).toBeVisible();

  await page.goto('/search');
  await page.getByLabel('Search all study material').fill('operating');
  await page.getByRole('button', { name: 'Search' }).click();
  await expect(page.locator('.search-result').first()).toBeVisible();
  await page.goto('/progress');
  await expect(page.getByText('Quizzes taken')).toBeVisible();
  await page.screenshot({ path: path.join(screenshots, 'video-completed-study.png'), fullPage: true });

  await page.goto('/lectures');
  await page.getByLabel('Search lectures').fill(title);
  await expect(page.getByText(title)).toBeVisible();
  await page.getByText(title).click();
  page.once('dialog', dialog => dialog.accept());
  await page.getByRole('button', { name: /Delete/ }).click();
  await expect(page).toHaveURL(/\/lectures$/);
});
