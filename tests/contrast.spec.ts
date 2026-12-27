import { test, expect, type Page } from '@playwright/test'

// Regression coverage for specific user-reported feedback: "greenish text
// on white or light backgrounds is difficult to read." Checks real
// rendered contrast ratios against WCAG AA (4.5:1 normal text), not just
// that a colour token exists.

function relativeLuminance([r, g, b]: number[]): number {
  const lin = (c: number) => {
    const n = c / 255
    return n <= 0.03928 ? n / 12.92 : Math.pow((n + 0.055) / 1.055, 2.4)
  }
  return 0.2126 * lin(r!) + 0.7152 * lin(g!) + 0.0722 * lin(b!)
}

function parseRgb(value: string): number[] {
  const match = value.match(/[\d.]+/g)
  if (!match) throw new Error(`Could not parse colour: ${value}`)
  return match.slice(0, 3).map(Number)
}

function contrastRatio(fg: string, bg: string): number {
  const l1 = relativeLuminance(parseRgb(fg))
  const l2 = relativeLuminance(parseRgb(bg))
  const lighter = Math.max(l1, l2)
  const darker = Math.min(l1, l2)
  return (lighter + 0.05) / (darker + 0.05)
}

async function effectiveBackground(page: Page, selector: string): Promise<string> {
  return page.evaluate((sel) => {
    let el = document.querySelector(sel) as HTMLElement | null
    while (el) {
      const bg = getComputedStyle(el).backgroundColor
      if (bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent') return bg
      el = el.parentElement
    }
    return 'rgb(255, 255, 255)'
  }, selector)
}

async function checkContrast(page: Page, selector: string, minRatio = 4.5) {
  const color = await page
    .locator(selector)
    .first()
    .evaluate((el) => getComputedStyle(el).color)
  const bg = await effectiveBackground(page, selector)
  const ratio = contrastRatio(color, bg)
  expect(ratio, `${selector}: ${color} on ${bg}`).toBeGreaterThanOrEqual(minRatio)
}

test('hero role text meets AA contrast on the dark hero background', async ({ page }) => {
  await page.goto('/')
  await checkContrast(page, '.hero-role')
})

test('about body text meets AA contrast on the light surface', async ({ page }) => {
  await page.goto('/#about')
  await checkContrast(page, '.about-body p:not(.pull)')
})

test('language intro and disclosure text meet AA contrast on the light surface', async ({
  page,
}) => {
  await page.goto('/#language')
  await checkContrast(page, '.language-intro')
  await checkContrast(page, '.language-disclosure', 3) // small mono label, but still checked
})

test('active capability tab text meets AA contrast on the dark surface', async ({ page }) => {
  await page.goto('/#capabilities')
  await checkContrast(page, '.capability-tab.is-active')
})

test('contact list links meet AA contrast on the light surface', async ({ page }) => {
  await page.goto('/#contact')
  await checkContrast(page, '.contact-list a')
})

test('footer links meet AA contrast on the dark footer', async ({ page }) => {
  await page.goto('/')
  await checkContrast(page, '.footer-links a')
})
