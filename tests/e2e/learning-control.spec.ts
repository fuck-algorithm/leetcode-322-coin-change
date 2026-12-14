import { expect, test } from '@playwright/test';

test('manual stepping stops autoplay long enough to inspect the chosen frame', async ({ page }) => {
  await page.goto('');
  await page.getByTestId('play-pause-btn').click();
  await expect(page.getByTestId('play-pause-btn')).toContainText('Pause');
  await page.getByTestId('next-step-btn').click();
  await expect(page.getByTestId('play-pause-btn')).toContainText('Play');
  const chosen = await page.getByTestId('timeline-meta').innerText();
  // Deliberately wait longer than a 1x tick to prove the chosen frame remains paused.
  await page.waitForTimeout(1300);
  await expect(page.getByTestId('timeline-meta')).toHaveText(chosen);
  await page.getByTestId('play-pause-btn').click();
  const track = page.getByTestId('timeline-track');
  const box = (await track.boundingBox())!;
  await track.dispatchEvent('mousedown', { clientX: box.x + box.width / 2 });
  await page.mouse.up();
  await expect(page.getByTestId('play-pause-btn')).toContainText('Play');
  const sought = await page.getByTestId('timeline-meta').innerText();
  await page.waitForTimeout(1300);
  await expect(page.getByTestId('timeline-meta')).toHaveText(sought);
});

test('reading a problem pauses without changing the step or resuming on close', async ({ page }) => {
  await page.goto('');
  await page.getByTestId('next-step-btn').click();
  await page.getByTestId('play-pause-btn').click();
  await page.getByTestId('problem-desc-btn').click();
  await expect(page.getByTestId('problem-desc-modal')).toBeVisible();
  const chosen = await page.getByTestId('timeline-meta').innerText();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('r');
  await page.waitForTimeout(1300);
  await expect(page.getByTestId('timeline-meta')).toHaveText(chosen);
  await page.getByTestId('problem-desc-close').click();
  await expect(page.getByTestId('play-pause-btn')).toContainText('Play');
});

test('input editing and focused buttons keep their native keyboard behavior', async ({ page }) => {
  await page.goto('');
  await page.getByTestId('next-step-btn').click();
  const chosen = await page.getByTestId('timeline-meta').innerText();
  await page.getByTestId('input-toggle').click();
  const input = page.getByTestId('algo-input');
  await input.fill('');
  await input.pressSequentially('r r');
  await input.press('ArrowLeft');
  await expect(input).toHaveValue('r r');
  await expect(page.getByTestId('timeline-meta')).toHaveText(chosen);
  // Close without committing valid data, then activate Next with native Space.
  await page.getByTestId('input-toggle').click();
  await page.getByTestId('next-step-btn').focus();
  await page.keyboard.press('Space');
  await expect(page.getByTestId('timeline-meta')).toContainText('Step 3 /');
  await expect(page.getByTestId('play-pause-btn')).toContainText('Play');
});

test('the table caption states the dp meaning before any transition is applied', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('');
  const caption = page.locator('[data-label-id="table-caption"]');
  await expect(caption).toContainText('dp[i]');
  await page.getByTestId('ui-language-zh-CN').click();
  await expect(caption).toContainText('dp[i]');
  await expect(caption).toContainText('最少硬币数');
  // Navigating away and back shows the same caption without borrowing future state.
  await page.getByTestId('next-step-btn').click();
  await page.getByTestId('prev-step-btn').click();
  await expect(caption).toContainText('dp[i]');
});
