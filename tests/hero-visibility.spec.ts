import { test, expect } from '@playwright/test'

// Regression coverage for a real release-blocking bug: the hero's entrance
// used to hide the name/role/lede/CTAs via GSAP's immediateRender, so any
// delay or interruption in GSAP actually ticking (slow dev-mode compile,
// React Strict Mode's mount/cleanup/mount, a slow device) left the whole
// hero blank indefinitely. The fix makes all of this visible by plain CSS
// defaults, with GSAP only ever touching decorative elements on top of
// that. These tests check real computed opacity, not just DOM presence,
// and check it essentially immediately -- not after a generous wait that
// would hide exactly this class of bug.

const ESSENTIAL_SELECTORS = [
  '.hero-line',
  '.hero-role',
  '.hero-lede',
  '.hero-actions',
  '.hero-portrait',
]

async function assertHeroVisibleNow(page: import('@playwright/test').Page) {
  for (const selector of ESSENTIAL_SELECTORS) {
    const elements = page.locator(selector)
    const count = await elements.count()
    expect(count, `${selector} should exist`).toBeGreaterThan(0)
    for (let i = 0; i < count; i++) {
      const opacity = await elements.nth(i).evaluate((el) => getComputedStyle(el).opacity)
      expect(Number(opacity), `${selector}[${i}] opacity`).toBeGreaterThan(0)
    }
  }
  const portraitImg = page.locator('.portrait-frame img')
  await expect(portraitImg).toBeVisible()
  const imgOpacity = await portraitImg.evaluate((el) => getComputedStyle(el).opacity)
  expect(Number(imgOpacity)).toBe(1)
}

test('hero essential content is visible almost immediately on fresh load, not gated on animation', async ({
  page,
}) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  // Deliberately short: this is exactly the window in which the old bug
  // left everything at opacity: 0.
  await page.waitForTimeout(150)
  await assertHeroVisibleNow(page)
})

test('hero remains visible well after load too (no later regression into hidden state)', async ({
  page,
}) => {
  await page.goto('/')
  await page.waitForTimeout(3000)
  await assertHeroVisibleNow(page)
})

test('hero is visible immediately after a hard reload', async ({ page }) => {
  await page.goto('/')
  await page.waitForTimeout(500)
  await page.reload({ waitUntil: 'domcontentloaded' })
  await page.waitForTimeout(150)
  await assertHeroVisibleNow(page)
})

test('hero is visible under reduced motion with no animation at all', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce' })
  const page = await context.newPage()
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  await page.waitForTimeout(50)
  await assertHeroVisibleNow(page)
  await context.close()
})

test('portrait image never has its opacity controlled by JS', async ({ page }) => {
  await page.goto('/')
  await page.waitForTimeout(2000)
  const opacity = await page
    .locator('.portrait-frame img')
    .evaluate((el) => getComputedStyle(el).opacity)
  expect(Number(opacity)).toBe(1)
})
