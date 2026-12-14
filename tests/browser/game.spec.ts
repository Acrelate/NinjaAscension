import { test, expect } from '@playwright/test'
test('wall jump, pause, resume, loss, restart, home', async ({
  page,
  isMobile,
}) => {
  const errors: string[] = []
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text())
  })
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('response', (res) => {
    if (!res.ok() && res.status() >= 400) errors.push(res.url())
  })
  await page.goto('./')
  await page.click('#start')
  const canvas = page.locator('canvas')
  if (isMobile) await canvas.tap()
  else await page.keyboard.press('Space')
  await expect(page.locator('#hud')).toHaveAttribute('data-wall', 'right')
  await page.click('#pause')
  await page.click('#resume')
  // Return to the opening lane and check that the first mistake is recoverable.
  if (isMobile) await canvas.tap()
  else await page.keyboard.press('Space')
  await expect(page.locator('#hud')).toHaveAttribute('data-wall', 'left')
  await expect(page.locator('#arena')).toHaveClass(/danger/, { timeout: 9000 })
  await expect(page.locator('#pause')).toBeVisible()
  await expect(page.locator('#back')).toBeVisible({ timeout: 15000 })
  await expect(page.locator('.record')).toBeVisible()
  await page.click('#start')
  await expect(page.locator('#hud')).toHaveAttribute('data-wall', 'left')
  await page.keyboard.press('Escape')
  await page.click('#back')
  await expect(page.locator('#start')).toBeVisible()
  const record = await page.locator('.best strong').innerText()
  expect(parseInt(record)).toBeGreaterThan(0)
  await page.reload()
  await expect(page.locator('.best strong')).toHaveText(record)
  expect(errors).toEqual([])
})
test('panels, sound, saved settings and landscape', async ({ page }) => {
  await page.goto('./')
  await page.click('#settings')
  await page.click('#audio')
  await page.click('#motion')
  await page.click('#close')
  await expect(page.locator('#volume')).toHaveAttribute(
    'aria-label',
    '开启声音',
  )
  await page.reload()
  await expect(page.locator('#volume')).toHaveAttribute(
    'aria-label',
    '开启声音',
  )
  await page.click('#skins')
  await expect(page.locator('.character:disabled')).toHaveCount(2)
  await page.click('#close')
  await page.click('#medals')
  await expect(page.locator('.badge')).toHaveCount(6)
  await page.keyboard.press('Escape')
  await page.setViewportSize({ width: 812, height: 375 })
  await page.click('#start')
  await page.click('#pause')
  await page.click('#back')
  await expect(page.locator('.logo')).toBeVisible()
})
test('fails safely if local storage is unavailable', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new Error('unavailable')
      },
    })
  })
  await page.goto('./')
  await page.click('#volume')
  await expect(page.locator('#storage')).toBeVisible()
  await page.keyboard.press('Enter')
  await expect(page.locator('#pause')).toBeVisible()
  await page.evaluate(() => window.dispatchEvent(new Event('blur')))
  await expect(page.locator('#resume')).toBeVisible()
})

test('lethal mode ends on the first hit and keeps its own record', async ({
  page,
}) => {
  await page.goto('./')
  await page.click('#mode')
  await expect(page.locator('#start')).toContainText('挑战修罗')
  await page.click('#start')
  await expect(page.locator('#zone')).toContainText('修罗')
  // Simulation advances at most 100 ms per frame. On a busy CI renderer
  // wait for first contact separately from the results transition.
  await expect(page.locator('#height')).toHaveText('29 m', { timeout: 22000 })
  await expect(page.locator('#arena')).toHaveAttribute('inert', '')
  await expect(page.locator('.record')).toHaveText('29 m')
  await page.click('#back')
  await page.reload()
  await expect(page.locator('#mode')).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('.best strong')).toHaveText('29 m')
  await page.click('#mode')
  await expect(page.locator('.best strong')).toHaveText('0 m')
})
test('play outside the canvas, reserve the skill button, and keep controls reachable', async ({
  page,
  isMobile,
}) => {
  await page.setViewportSize({ width: 360, height: 800 })
  await page.goto('./')
  await page.click('#start')
  const tap = (x: number, y: number) =>
    isMobile ? page.touchscreen.tap(x, y) : page.mouse.click(x, y)
  const burst = await page.locator('#burst').boundingBox()
  expect(burst!.width).toBeGreaterThanOrEqual(44)
  await tap(burst!.x + burst!.width / 2, burst!.y + burst!.height / 2)
  await expect(page.locator('#hud')).toHaveAttribute('data-wall', 'left')
  await tap(160, 772)
  await expect(page.locator('#hud')).toHaveAttribute('data-wall', 'right')
  await page.setViewportSize({ width: 800, height: 360 })
  for (const id of ['#pause', '#burst']) {
    const b = (await page.locator(id).boundingBox())!
    expect(b.width).toBeGreaterThanOrEqual(44)
    expect(b.height).toBeGreaterThanOrEqual(44)
    expect(b.x + b.width).toBeLessThanOrEqual(800)
    expect(b.y + b.height).toBeLessThanOrEqual(360)
  }
  await tap(120, 220)
  await expect(page.locator('#hud')).toHaveAttribute('data-wall', 'left')
})
