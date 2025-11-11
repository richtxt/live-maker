// @ts-check
const { test, expect } = require('@playwright/test');
const path = require('node:path');

const demoPath = path.join(__dirname, '../../public/timeline.html');
const demoUrl = `file://${demoPath}`;

test('user can drag a sample onto the timeline and play it back', async ({ page }) => {
  await page.goto(demoUrl);

  await expect(page.locator('.clip')).toHaveCount(0);

  const sample = page.locator('[data-sample-id="kick-01"]');
  const timeline = page.locator('#timeline');

  const timelineBox = await timeline.boundingBox();
  if (!timelineBox) {
    throw new Error('Timeline bounding box not found');
  }

  const dropX = timelineBox.x + (timelineBox.width * 5) / 8;
  const dropY = timelineBox.y + timelineBox.height / 2;

  await sample.hover();
  await page.mouse.down();
  await page.mouse.move(dropX, dropY, { steps: 10 });
  await page.mouse.up();

  const clip = page.locator('.clip');
  await expect(clip).toHaveCount(1);
  await expect(clip).toHaveAttribute('data-start-beat', '5');
  await expect(clip).toContainText('Kick');

  await page.click('#play');
  await expect(page.locator('#status')).toHaveText(/Playing…/);

  await expect.poll(async () => {
    return page.evaluate(() => window.__timelineEvents?.slice(-1)[0] || '');
  }).toContain('Playing timeline');

  await page.click('#stop');
  await expect(page.locator('#status')).toHaveText(/Stopped/);
});
