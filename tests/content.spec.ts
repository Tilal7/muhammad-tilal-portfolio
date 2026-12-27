import { test, expect } from '@playwright/test'

const SECTION_IDS = ['top', 'about', 'capabilities', 'work', 'language', 'experience', 'contact']

test('loads with no console errors or uncaught exceptions', async ({ page }) => {
  const errors: string[] = []
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text())
  })
  page.on('pageerror', (err) => errors.push(err.message))

  await page.goto('/')
  await page.waitForLoadState('networkidle')

  expect(errors).toEqual([])
})

test('all narrative sections are present with real content', async ({ page }) => {
  await page.goto('/')
  for (const id of SECTION_IDS) {
    await expect(page.locator(`#${id}`)).toBeAttached()
  }
  await expect(page.locator('h1')).toContainText('Muhammad Tilal')
  await expect(page.locator('#work')).toContainText('AI Workout Recommendation Website')
  await expect(page.locator('#experience')).toContainText('Iqra University')
})

test('no horizontal overflow at common breakpoints', async ({ page }) => {
  for (const width of [320, 375, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/')
    await page.waitForLoadState('networkidle')
    const { scrollWidth, clientWidth } = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }))
    expect(scrollWidth, `overflow at ${width}px`).toBeLessThanOrEqual(clientWidth + 1)
  }
})

test('refresh mid-page restores a usable state with no dead content', async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight * 0.6))
  await page.reload()
  await page.waitForLoadState('networkidle')
  await page.waitForTimeout(300)

  // Wherever the browser's scroll restoration lands, nothing already at or
  // above that point should be stuck invisible — confirm immediately, then
  // confirm scrolling the rest of the way still reveals everything below.
  const landedResult = await page.evaluate(() => {
    const passed = Array.from(document.querySelectorAll('.reveal')).filter(
      (el) => el.getBoundingClientRect().bottom <= window.innerHeight,
    )
    return {
      passed: passed.length,
      passedVisible: passed.filter((el) => el.classList.contains('is-visible')).length,
    }
  })
  expect(landedResult.passedVisible).toBe(landedResult.passed)

  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  await page.waitForTimeout(500)
  const result = await page.evaluate(() => {
    const all = document.querySelectorAll('.reveal')
    const visible = document.querySelectorAll('.reveal.is-visible')
    return { total: all.length, visible: visible.length }
  })
  expect(result.visible).toBe(result.total)
  await expect(page.locator('#contact')).toBeVisible()
})

test('direct deep link to a section works and reveals everything up to it', async ({ page }) => {
  await page.goto('/#experience')
  await page.waitForTimeout(800)
  await expect(page.locator('#experience')).toBeInViewport()

  // Sections skipped over on the way to #experience (hero through language)
  // must already be visible if the user scrolls back up — sections still
  // ahead (contact) are fine staying pending for the normal scroll reveal.
  const result = await page.evaluate(() => {
    const passed = Array.from(document.querySelectorAll('.reveal')).filter(
      (el) => el.getBoundingClientRect().bottom <= window.innerHeight,
    )
    return {
      passed: passed.length,
      passedVisible: passed.filter((el) => el.classList.contains('is-visible')).length,
    }
  })
  expect(result.passed).toBeGreaterThan(0)
  expect(result.passedVisible).toBe(result.passed)
})
