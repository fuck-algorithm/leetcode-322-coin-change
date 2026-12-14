import { expect, test, type Page } from '@playwright/test';

// 322 specific teaching trace: dp cell, candidate card, commit label, unreachable dependency.
const commit = async (page: Page, raw: string) => {
  await page.getByTestId('input-toggle').click();
  const input = page.getByTestId('algo-input');
  await input.fill(raw);
  await input.blur();
  await page.getByTestId('input-toggle').click();
};
const seek = async (page: Page, fraction: number) => {
  const track = page.getByTestId('timeline-track');
  const box = (await track.boundingBox())!;
  await track.dispatchEvent('mousedown', { clientX: box.x + box.width * fraction });
  await page.mouse.up();
};
const cell = (page: Page, amount: number) => page.locator(`[data-node-id="dp-${amount}"]`);

test('teaching: custom input rebuilds the actual dp trace, not just the input echo', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('');
  await commit(page, '{"coins":[1,2,5],"amount":4}');
  await expect(cell(page, 2)).toHaveCount(1);
  await expect(cell(page, 4)).toHaveCount(1);
  await seek(page, 1);
  await expect(page.locator('[data-node-id="result"] .node-label')).toHaveText('2');
  await expect(page.getByTestId('step-narration')).toContainText(/Return|返回|returns/);
  // Switching to a shorter trace while at the end must reset safely.
  await commit(page, '{"coins":[2],"amount":3}');
  await expect(page.locator('[data-node-id^="dp-"]')).toHaveCount(4);
  await expect(page.getByTestId('step-narration')).toBeVisible();
});

for (const reducedMotion of ['reduce', 'no-preference'] as const) {
  test(`teaching: candidate precedes commit and survives a backwards seek (${reducedMotion})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion });
    await page.goto('');
    await commit(page, '{"coins":[2],"amount":2}');
    const op = () => page.getByTestId('operation-badge').getAttribute('data-operation');
    const narration = () => page.getByTestId('step-narration').innerText();
    const total = Number((await page.getByTestId('timeline-meta').innerText()).split('/')[1]);
    // Walk to the first candidate calculation, then verify the target cell is still unreachable.
    let index = 0;
    while (index < total && !(await op())?.includes('calculate')) {
      await page.getByTestId('next-step-btn').click();
      index += 1;
    }
    expect(await op()).toBe('calculate');
    await expect(cell(page, 2).locator('.node-label')).toHaveText('∞');
    await page.getByTestId('next-step-btn').click();
    expect(await op()).toBe('compare');
    await expect(cell(page, 2).locator('.node-label')).toHaveText('∞');
    await page.getByTestId('next-step-btn').click();
    expect(await op()).toBe('update');
    await expect(cell(page, 2).locator('.node-label')).toHaveText('1');
    // Backwards seek to the end, then non-sequentially to the calculation frame again.
    await seek(page, 1);
    await expect(page.locator('[data-node-id="result"] .node-label')).toHaveText('1');
    const totalAfter = Number((await page.getByTestId('timeline-meta').innerText()).split('/')[1]);
    await seek(page, (Number(narration.length) ? index : index) / (totalAfter - 1));
    await expect(page.getByTestId('operation-badge')).toHaveAttribute('data-operation', 'calculate');
    await expect(cell(page, 2).locator('.node-label')).toHaveText('∞');
    await page.getByTestId('ui-language-zh-CN').click();
    await expect(cell(page, 2).locator('.node-label')).toHaveText('∞');
    await expect(page.getByTestId('step-narration')).toBeVisible();
  });
}

for (const locale of ['en', 'zh-CN'] as const) {
  test(`teaching: callouts stay inside the canvas and do not cover values (${locale})`, async ({ page }) => {
    test.setTimeout(180_000);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 1366, height: 768 });
    await page.goto('');
    await page.getByTestId(`ui-language-${locale}`).click();
    const total = Number((await page.getByTestId('timeline-meta').innerText()).split('/')[1]);
    for (let index = 0; index < total; index += 1) {
      if (index) await page.getByTestId('next-step-btn').click();
      const outside = await page.evaluate(() => {
        const svg = document.querySelector('[data-testid="canvas-svg"]')!.getBoundingClientRect();
        return [...document.querySelectorAll('.label-bg')].filter((label) => {
          const rect = label.getBoundingClientRect();
          return rect.left < svg.left - 0.5 || rect.right > svg.right + 0.5 || rect.top < svg.top - 0.5 || rect.bottom > svg.bottom + 0.5;
        }).length;
      });
      expect(outside, `step ${index}`).toBe(0);
    }
    const metricOverlap = await page.evaluate(() => {
      const button = document.querySelector('[data-testid="community-btn"]')!.getBoundingClientRect();
      return [...document.querySelectorAll('.metric-chip')].some((node) => {
        const rect = node.getBoundingClientRect();
        return rect.right > button.left && rect.left < button.right && rect.bottom > button.top && rect.top < button.bottom;
      });
    });
    expect(metricOverlap).toBe(false);
  });
}
