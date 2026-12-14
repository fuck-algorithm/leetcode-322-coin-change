import { expect, test } from '@playwright/test';

for (const locale of ['en', 'zh-CN'] as const) {
  test(`dp dependency and write-back arrows are labelled with real values (${locale})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('');
    await page.getByTestId('ui-language-' + locale).click();
    const total = Number((await page.getByTestId('timeline-meta').innerText()).split('/')[1]);
    let sawRead = false;
    let sawCommit = false;
    for (let index = 0; index < total; index += 1) {
      if (index) await page.getByTestId('next-step-btn').click();
      const operation = await page.getByTestId('operation-badge').getAttribute('data-operation');
      const narration = await page.getByTestId('step-narration').innerText();
      const dependencyRead = operation === 'read' && /Read dp\[|读取 dp\[/.test(narration);
      if (dependencyRead && !sawRead) {
        await expect(page.locator('.canvas-arrow')).toHaveCount(1);
        await expect(page.locator('.arrow-label')).toContainText('dp[');
        sawRead = true;
      }
      if (operation === 'update' && (await page.locator('[data-label-id^="write-"]').count()) > 0) {
        const write = page.locator('[data-label-id^="write-"]');
        await expect(write).toContainText('→');
        await expect(page.locator('.canvas-arrow')).toHaveCount(2);
        sawCommit = true;
      }
      if (sawRead && sawCommit) break;
    }
    expect(sawRead && sawCommit).toBe(true);
  });
}

test('switching to reduced motion immediately completes the paused arrow without another action', async ({ page }) => {
  const start = new Date('2026-01-01T00:00:00Z');
  await page.clock.install({ time: start });
  await page.clock.pauseAt(new Date(start.getTime() + 1000));
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('');
  await page.getByTestId('next-step-btn').click();
  await page.getByTestId('next-step-btn').click();
  // Advance to the first frame that actually draws a dependency arrow.
  for (let index = 0; index < 30 && (await page.locator('.arrow-line').count()) === 0; index += 1) {
    await page.getByTestId('next-step-btn').click();
  }
  const path = page.locator('.arrow-line').first();
  await expect(path).toHaveAttribute('stroke-dashoffset', '1');
  const step = await page.getByTestId('timeline-meta').innerText();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(path).toHaveAttribute('stroke-dashoffset', '0');
  const target = await path.getAttribute('d');
  await page.clock.runFor(1000);
  await expect(path).toHaveAttribute('d', target!);
  await expect(path).toHaveAttribute('stroke-dashoffset', '0');
  await expect(page.getByTestId('timeline-meta')).toHaveText(step);
  await expect(page.getByTestId('play-pause-btn')).toContainText('Play');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.clock.runFor(1000);
  await expect(path).toHaveAttribute('d', target!);
  await expect(page.getByTestId('timeline-meta')).toHaveText(step);
});
