import { test, expect } from '@playwright/test'
test('50 restarts preserve one canvas and reset the player', async ({
  page,
}) => {
  test.setTimeout(120000)
  await page.goto('./')
  await page.click('#start')
  for (let n = 0; n < 50; n++) {
    await page.keyboard.press('Space')
    await page.keyboard.press('Escape')
    await page.click('#start')
    await expect(page.locator('#hud')).toHaveAttribute('data-wall', 'left')
  }
  await expect(page.locator('canvas')).toHaveCount(1)
  await page.locator('canvas').click()
  await expect(page.locator('#hud')).toHaveAttribute('data-wall', 'right')
})
