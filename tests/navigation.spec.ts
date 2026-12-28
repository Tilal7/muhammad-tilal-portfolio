import { test, expect } from '@playwright/test'

test('primary nav links jump to their section', async ({ page, isMobile }) => {
  test.skip(isMobile, 'primary nav is hidden in favour of the mobile menu below 880px')

  await page.goto('/')
  await page.click('.primary-nav a[href="#work"]')
  await page.waitForTimeout(600)
  await expect(page.locator('#work')).toBeInViewport()
})

test('mobile menu opens, focuses first link, and closes on Escape', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'menu toggle is only visible on mobile viewports')

  await page.goto('/')
  await page.click('.menu-toggle')
  await expect(page.locator('#mobile-nav')).toHaveClass(/is-open/)

  const focusedText = await page.evaluate(() => document.activeElement?.textContent?.trim())
  expect(focusedText).toBe('About')

  await page.keyboard.press('Escape')
  await expect(page.locator('.menu-toggle')).toHaveAttribute('aria-expanded', 'false')
})

test('resume link points at a resolvable, correctly-based asset path', async ({
  page,
  request,
}) => {
  await page.goto('/')
  const href = await page.getAttribute('a[href*="Resume.pdf"]', 'href')
  expect(href).toBeTruthy()
  const response = await request.get(new URL(href!, page.url()).toString())
  expect(response.status()).toBe(200)
})

test('footer external links point at the correct verified profiles', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('.footer-links a[aria-label="GitHub"]')).toHaveAttribute(
    'href',
    'https://github.com/Tilal7',
  )
  await expect(page.locator('.footer-links a[aria-label="LinkedIn"]')).toHaveAttribute(
    'href',
    'https://www.linkedin.com/in/talal-shahzad-0a8151308',
  )
})

test('back to top returns to the hero', async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  await page.click('.footer-links a:has-text("Back to top")')
  await page.waitForTimeout(600)
  await expect(page.locator('#top')).toBeInViewport()
})
