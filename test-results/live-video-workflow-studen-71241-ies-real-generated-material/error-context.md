# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: live-video-workflow.spec.js >> student uploads an authorized MP4 and studies real generated material
- Location: e2e/live-video-workflow.spec.js:6:1

# Error details

```
Test timeout of 1500000ms exceeded.
```

```
Error: locator.click: Test timeout of 1500000ms exceeded.
Call log:
  - waiting for getByRole('link', { name: /Start 5-question quiz/i })

```

# Page snapshot

```yaml
- generic [ref=f3e3]:
  - complementary [ref=f3e4]:
    - link "lectureloom ." [ref=f3e6] [cursor=pointer]:
      - /url: /dashboard
      - text: lectureloom
      - generic [ref=f3e9]: .
    - generic [ref=f3e10]: YOUR WORKSPACE
    - navigation [ref=f3e11]:
      - link "Dashboard" [ref=f3e12] [cursor=pointer]:
        - /url: /dashboard
      - link "Courses" [ref=f3e18] [cursor=pointer]:
        - /url: /courses
      - link "Lectures" [ref=f3e21] [cursor=pointer]:
        - /url: /lectures
      - link "Quizzes" [ref=f3e25] [cursor=pointer]:
        - /url: /quizzes
      - link "Flashcards" [ref=f3e30] [cursor=pointer]:
        - /url: /flashcards
      - link "Progress" [ref=f3e35] [cursor=pointer]:
        - /url: /progress
      - link "Search" [ref=f3e38] [cursor=pointer]:
        - /url: /search
      - link "Settings" [ref=f3e42] [cursor=pointer]:
        - /url: /settings
    - generic [ref=f3e46]:
      - text: A LITTLE EVERY DAY
      - heading "Make knowledge stick." [level=4] [ref=f3e47]
      - paragraph [ref=f3e48]: Your next breakthrough starts with one lecture.
      - link "Upload a lecture" [ref=f3e49] [cursor=pointer]:
        - /url: /upload
    - generic [ref=f3e51]:
      - button "Dark mode" [ref=f3e52] [cursor=pointer]
      - generic [ref=f3e55]:
        - generic [ref=f3e56]: V
        - generic [ref=f3e57]:
          - strong [ref=f3e58]: Video Workflow Student
          - generic [ref=f3e59]: Student workspace
        - button "Sign out" [ref=f3e60] [cursor=pointer]
  - generic [ref=f3e64]:
    - banner [ref=f3e65]:
      - generic [ref=f3e66]: A clearer way to learn
      - generic [ref=f3e67]:
        - textbox "Search your workspace" [ref=f3e71]:
          - /placeholder: Search your workspace…
        - generic [ref=f3e72]: ↵
      - button "Processing notifications" [ref=f3e74] [cursor=pointer]
      - link "Your profile" [ref=f3e78] [cursor=pointer]:
        - /url: /settings
        - text: V
    - main [ref=f3e79]:
      - generic [ref=f3e80]:
        - generic [ref=f3e82]:
          - heading "Authorized video workflow 1797880186077" [level=1] [ref=f3e83]
          - paragraph [ref=f3e84]: Your recording is saved. Open processing to follow its progress or retry a failed job.
        - generic [ref=f3e85]: queued
        - paragraph [ref=f3e86]:
          - link "View processing" [ref=f3e87] [cursor=pointer]:
            - /url: /lectures/6b29797c541498b5d8b3765f/processing
    - contentinfo [ref=f3e88]:
      - text: Built for curious minds.
      - generic [ref=f3e89]: Lectureloom · Your personal study space
```

# Test source

```ts
  1  | import path from 'node:path';
  2  | import { test, expect } from '@playwright/test';
  3  | 
  4  | test.setTimeout(25 * 60 * 1000);
  5  | 
  6  | test('student uploads an authorized MP4 and studies real generated material', async ({ page }) => {
  7  |   const email = `video-e2e-${Date.now()}@example.test`;
  8  |   const title = `Authorized video workflow ${Date.now()}`;
  9  |   const screenshots = path.resolve('../evaluation-results/frontend-e2e');
  10 | 
  11 |   await page.goto('/register');
  12 |   await page.getByLabel('Full name').fill('Video Workflow Student');
  13 |   await page.getByLabel('Email address').fill(email);
  14 |   await page.getByLabel('Password').fill('safe-live-e2e-password-2026');
  15 |   await page.getByRole('button', { name: 'Create your workspace' }).click();
  16 |   await page.getByRole('button', { name: /explore first/i }).click();
  17 |   await page.goto('/courses/new');
  18 |   await page.getByLabel('Course name').fill('Authorized Video Integration');
  19 |   await page.getByLabel('Course code').fill('VIDEO-101');
  20 |   await page.getByRole('button', { name: 'Create course' }).click();
  21 | 
  22 |   await page.getByRole('link', { name: /Upload lecture/i }).click();
  23 |   await page.locator('input[type=file]').setInputFiles(path.resolve('../.runtime/e2e/authorized-sample-lecture.mp4'));
  24 |   await page.getByLabel('Lecture title').fill(title);
  25 |   await page.getByRole('button', { name: /Upload and process/i }).click();
  26 |   await expect(page).toHaveURL(/\/lectures\/[^/]+\/processing$/, { timeout: 30000 });
  27 |   const lectureId = /\/lectures\/([^/]+)\/processing/.exec(new URL(page.url()).pathname)?.[1];
  28 |   expect(lectureId).toBeTruthy();
  29 |   await page.reload();
  30 |   await expect(page.locator('.stage-list')).toBeVisible();
  31 |   await page.screenshot({ path: path.join(screenshots, 'video-processing.png'), fullPage: true });
  32 | 
  33 |   await expect(page).toHaveURL(/\/lectures\/[^/]+$/, { timeout: 23 * 60 * 1000 });
  34 |   await expect(page.getByRole('heading', { name: 'Transcript' })).toBeVisible({ timeout: 30000 });
  35 |   await expect(page.locator('video[aria-label="Lecture recording"]')).toBeVisible();
  36 |   await expect(page.locator('.transcript-segment').nth(1)).toBeVisible();
  37 |   await page.locator('.transcript-segment').nth(1).click();
  38 |   await expect.poll(() => page.locator('video[aria-label="Lecture recording"]').evaluate(video => video.currentTime)).toBeGreaterThan(0);
  39 | 
  40 |   const download = page.waitForEvent('download');
  41 |   await page.getByLabel('Download transcript').click();
  42 |   await expect((await download).suggestedFilename()).toMatch(/transcript\.txt$/);
  43 | 
  44 |   await page.getByRole('tab', { name: 'notes' }).click();
  45 |   await expect(page.getByText(/Study notes|Key points/i).first()).toBeVisible();
  46 |   await page.getByRole('tab', { name: 'topics' }).click();
  47 |   await expect(page.locator('.topic-list button').first()).toBeVisible();
  48 |   await page.getByRole('tab', { name: 'flashcards' }).click();
  49 |   await page.getByRole('button', { name: 'Reveal answer' }).click();
  50 |   await page.getByRole('button', { name: /Know it/i }).click();
  51 | 
  52 |   await page.getByRole('tab', { name: 'quiz' }).click();
  53 |   await page.getByRole('button', { name: 'Generate new quiz' }).click();
  54 |   // A warm compact model can complete regeneration before the browser samples
  55 |   // the intermediate route; both routes are valid real lifecycle outcomes.
  56 |   await expect(page).toHaveURL(/\/lectures\/[^/]+(?:\/processing)?(?:\?.*)?$/, { timeout: 30000 });
  57 |   await expect(page).toHaveURL(/\/lectures\/[^/]+(?:\?.*)?$/, { timeout: 8 * 60 * 1000 });
  58 |   await page.goto(`/lectures/${lectureId}?tab=quiz`);
> 59 |   await page.getByRole('link', { name: /Start 5-question quiz/i }).click();
     |                                                                    ^ Error: locator.click: Test timeout of 1500000ms exceeded.
  60 |   await page.locator('input[type=radio]').first().check();
  61 |   await page.getByRole('button', { name: 'Submit quiz' }).first().click();
  62 |   await page.getByRole('button', { name: 'Submit answers' }).click();
  63 |   await expect(page.getByText('YOUR SCORE')).toBeVisible();
  64 |   await expect(page.getByText('Why this is correct').first()).toBeVisible();
  65 | 
  66 |   await page.goto('/search');
  67 |   await page.getByLabel('Search all study material').fill('operating');
  68 |   await page.getByRole('button', { name: 'Search' }).click();
  69 |   await expect(page.locator('.search-result').first()).toBeVisible();
  70 |   await page.goto('/progress');
  71 |   await expect(page.getByText('Quizzes taken')).toBeVisible();
  72 |   await page.screenshot({ path: path.join(screenshots, 'video-completed-study.png'), fullPage: true });
  73 | 
  74 |   await page.goto('/lectures');
  75 |   await page.getByLabel('Search lectures').fill(title);
  76 |   await expect(page.getByText(title)).toBeVisible();
  77 |   await page.getByText(title).click();
  78 |   page.once('dialog', dialog => dialog.accept());
  79 |   await page.getByRole('button', { name: /Delete/ }).click();
  80 |   await expect(page).toHaveURL(/\/lectures$/);
  81 | });
  82 | 
```