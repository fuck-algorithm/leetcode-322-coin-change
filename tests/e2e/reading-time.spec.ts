import { expect, test, type Page } from '@playwright/test';

const step = async (page: Page) => {
  const text = await page.getByTestId('timeline-meta').innerText();
  const match = text.match(/(\d+)\s*\/\s*(\d+)/);
  if (!match) throw new Error(`unparsable step text: ${text}`);
  return { current: Number(match[1]), total: Number(match[2]) };
};

// 322 schedule: authored per-frame dwell must survive language changes and manual steps must cancel timers.
for (const reducedMotion of ['reduce', 'no-preference'] as const) {
  test(`formula reading time survives language changes without restarting (${reducedMotion})`, async ({ page }) => {
    const start = new Date('2026-01-01T00:00:00Z');
    await page.clock.install({ time: start });
    await page.clock.pauseAt(new Date(start.getTime() + 1000));
    await page.emulateMedia({ reducedMotion });
    await page.goto('');
    await page.getByTestId('next-step-btn').click();
    await page.getByTestId('play-pause-btn').click();
    await expect(page.getByTestId('play-pause-btn')).toContainText(/Pause|暂停/);
    const before = await step(page);
    await page.clock.fastForward(1100);
    const after = await step(page);
    expect(after.current).toBeGreaterThanOrEqual(before.current);
    expect(after.current - before.current).toBeLessThanOrEqual(2);
    await page.getByTestId('ui-language-zh-CN').click();
    await expect(page.getByTestId('timeline-meta')).toContainText('步骤');
    await page.getByTestId('prev-step-btn').click();
    await page.clock.fastForward(20000);
    await expect(page.getByTestId('play-pause-btn')).toContainText('播放');
  });
}

test('manual stepping cancels the pending tick and speed changes scale the schedule', async ({ page }) => {
  const start = new Date('2026-01-01T00:00:00Z');
  await page.clock.install({ time: start });
  await page.clock.pauseAt(new Date(start.getTime() + 1000));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('');
  await page.getByTestId('speed-3x').click();
  await page.getByTestId('play-pause-btn').click();
  const before = await step(page);
  await page.clock.fastForward(2000);
  await expect.poll(async () => (await step(page)).current).not.toBe(before.current);
  await page.getByTestId('prev-step-btn').click();
  const chosen = await page.getByTestId('timeline-meta').innerText();
  await page.clock.fastForward(20000);
  await expect(page.getByTestId('timeline-meta')).toHaveText(chosen);
  await expect(page.getByTestId('play-pause-btn')).toContainText('Play');
});
