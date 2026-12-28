import { test, expect } from '@playwright/test'

test('capability tabs are keyboard operable and update the panel', async ({ page }) => {
  await page.goto('/#capabilities')
  const firstTab = page.locator('#capabilities [role="tab"]').first()
  await firstTab.focus()
  await expect(firstTab).toHaveAttribute('aria-selected', 'true')

  await page.keyboard.press('ArrowRight')
  const secondTab = page.locator('#capabilities [role="tab"]').nth(1)
  await expect(secondTab).toHaveAttribute('aria-selected', 'true')
  await expect(secondTab).toBeFocused()

  const panelId = await secondTab.getAttribute('aria-controls')
  await expect(page.locator(`#${panelId}`)).toBeVisible()
})

test('project workbench selection updates the detail panel', async ({ page }) => {
  await page.goto('/#work')
  const secondProjectTab = page.locator('#work [role="tab"]').nth(1)
  await secondProjectTab.click()
  await expect(secondProjectTab).toHaveAttribute('aria-selected', 'true')
  await expect(page.locator('.project-detail')).toContainText('heavily imbalanced transaction data')
})

test('reduced motion is respected: no intro animation lock, content fully visible', async ({
  browser,
}) => {
  const context = await browser.newContext({ reducedMotion: 'reduce' })
  const page = await context.newPage()
  await page.goto('/')
  await page.waitForTimeout(500)

  const heroLineOpacity = await page
    .locator('.hero-line')
    .first()
    .evaluate((el) => getComputedStyle(el).opacity)
  expect(Number(heroLineOpacity)).toBe(1)

  await context.close()
})
