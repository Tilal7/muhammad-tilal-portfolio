// Regenerates public/images/og-image.png from scripts/og-template.html.
// Run with: node scripts/generate-og-image.mjs
import { chromium } from '@playwright/test'
import { pathToFileURL } from 'node:url'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const scriptsDir = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(scriptsDir, '..')

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 })
const filePath = path.join(scriptsDir, 'og-template.html')
await page.goto(pathToFileURL(filePath).href)
await page.waitForTimeout(400)
await page.screenshot({ path: path.join(projectRoot, 'public/images/og-image.png') })
await browser.close()
console.log('OG image written to public/images/og-image.png')
