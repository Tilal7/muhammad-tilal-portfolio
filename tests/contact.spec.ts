import { test, expect } from '@playwright/test'

test('contact form shows accessible validation errors on empty submit', async ({ page }) => {
  await page.goto('/#contact')
  await page.waitForTimeout(500)

  await page.click('.contact-form button[type="submit"]')

  await expect(page.locator('#name-error')).toBeVisible()
  await expect(page.locator('#email-error')).toBeVisible()
  await expect(page.locator('#message-error')).toBeVisible()
  await expect(page.locator('#name')).toHaveAttribute('aria-invalid', 'true')
})

test('contact form rejects a malformed email', async ({ page }) => {
  await page.goto('/#contact')
  await page.waitForTimeout(500)

  await page.fill('#name', 'Test User')
  await page.fill('#email', 'not-an-email')
  await page.fill('#message', 'Hello there')
  await page.click('.contact-form button[type="submit"]')

  await expect(page.locator('#email-error')).toBeVisible()
})

test('contact form never claims the message was sent — only that a draft opened', async ({
  page,
  browserName,
}) => {
  // Headless WebKit has no registered mailto: handler, so assigning
  // location.href to a mailto: URL hangs the frame instead of no-op'ing
  // the way Chromium does. Not a product bug — real browsers with a mail
  // client installed behave like the Chromium/Firefox runs of this test.
  test.skip(
    browserName === 'webkit',
    'headless WebKit has no mailto: handler and hangs on navigation',
  )

  await page.goto('/#contact')
  await page.waitForTimeout(500)

  await page.fill('#name', 'Test User')
  await page.fill('#email', 'test@example.com')
  await page.fill('#message', 'Hello there')

  await page.click('.contact-form button[type="submit"]')
  const status = await page.locator('.form-status').textContent()
  expect(status).not.toMatch(/message (was )?sent/i)
  expect(status).toMatch(/pre-filled|email app/i)
})
