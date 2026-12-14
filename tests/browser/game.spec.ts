import { test,expect } from '@playwright/test'
test('canvas accepts desktop and mobile input',async({page,isMobile})=>{
 await page.goto('./')
 await expect(page.locator('#hud')).toContainText('忍者攀升')
 if(isMobile)await page.locator('canvas').tap()
 else await page.keyboard.press('Space')
 await expect(page.locator('#hud')).toHaveText('jump')
})
