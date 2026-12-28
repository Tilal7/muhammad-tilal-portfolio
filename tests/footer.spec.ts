import { test, expect } from '@playwright/test'

// Regression coverage for a real bug: SignalLayer's own explicit height
// (set via JS on #page-wrapper's absolutely-positioned overlay) could
// ratchet upward if real content ever got shorter between measurements,
// leaving invisible overflow below the actual footer that the page would
// scroll into. See docs/MOTION_SYSTEM.md / docs/QA_REPORT.md.

test('the document ends at the footer, not below it', async ({ page }) => {
  await page.goto('/')
  await page.waitForTimeout(1000)

  const gap = await page.evaluate(() => {
    const footer = document.querySelector('.site-footer')!
    const rect = footer.getBoundingClientRect()
    const footerBottom = rect.bottom + window.scrollY
    return document.documentElement.scrollHeight - footerBottom
  })

  expect(gap).toBeLessThan(2)
})

test('document height is stable after the viewport grows then shrinks back', async ({
  page,
  isMobile,
}) => {
  // This resizes to a 1440px desktop width, which isn't a scenario a real
  // mobile device ever produces. Under Chrome's mobile emulation, 100svh's
  // simulated dynamic-toolbar state can legitimately differ across a
  // resize cycle even at identical final dimensions -- a genuine mobile
  // browser behaviour, not the height-ratchet bug this test targets.
  test.skip(
    isMobile,
    'tests a desktop-width resize scenario; not meaningful under mobile device emulation',
  )

  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  await page.waitForTimeout(800)
  const before = await page.evaluate(() => document.documentElement.scrollHeight)

  // Growing the viewport inflates the hero's 100svh and thus total page
  // height -- then shrinking back must not leave the signal overlay
  // stuck at the taller size.
  await page.setViewportSize({ width: 1440, height: 1800 })
  await page.waitForTimeout(900)
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.waitForTimeout(900)

  const after = await page.evaluate(() => document.documentElement.scrollHeight)
  expect(after).toBe(before)
})
