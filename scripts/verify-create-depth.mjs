import assert from 'node:assert/strict'
import path from 'node:path'
import { chromium } from 'playwright'

const outputDir = path.resolve('../immersive-verification')
const browser = await chromium.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
})

try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1100 }, deviceScaleFactor: 1 })
  const errors = []
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('response', (response) => {
    if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`)
  })

  await page.goto('http://localhost:7102/', { waitUntil: 'domcontentloaded' })
  const comparison = page.locator('.creator-comparison')
  const range = page.getByRole('slider', { name: 'Compare 2D and 3D depth' })
  const canvas = page.locator('.comparison-depth-canvas')
  await range.waitFor()
  await comparison.scrollIntoViewIfNeeded()
  await page.evaluate(() => document.fonts.ready)
  await page.waitForFunction(() => document.querySelector('.comparison-depth-canvas')?.getAttribute('data-ready') === 'true')
  assert.equal(await canvas.getAttribute('data-renderer'), 'webgl-depth')
  await page.waitForFunction(() => {
    const image = document.querySelector('.comparison-flat')
    return image instanceof HTMLImageElement && image.complete && image.naturalWidth === 1152 && image.src.includes('create-cat-spatial.webp')
  })

  const bounds = await comparison.boundingBox()
  assert.ok(bounds)
  await page.mouse.click(bounds.x + bounds.width * 0.5, bounds.y + bounds.height * 0.5)
  assert.equal(await range.inputValue(), '50')
  await page.waitForTimeout(250)
  await comparison.screenshot({ path: path.join(outputDir, 'create-depth-50.png') })
  await page.locator('.creator-studio').screenshot({ path: path.join(outputDir, 'create-depth-studio.png') })

  await range.focus()
  await page.keyboard.press('Home')
  await page.waitForTimeout(500)
  const firstFrame = await canvas.screenshot({ path: path.join(outputDir, 'create-depth-spatial.png') })
  await page.waitForTimeout(900)
  const laterFrame = await canvas.screenshot({ path: path.join(outputDir, 'create-depth-spatial-later.png') })
  assert.ok(!firstFrame.equals(laterFrame), 'The depth-rendered canvas is not visually animating')

  await page.setViewportSize({ width: 375, height: 812 })
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 375)
  await comparison.evaluate((element) => {
    window.scrollTo({ top: element.getBoundingClientRect().top + window.scrollY - 96 })
  })
  await page.waitForTimeout(250)
  await page.screenshot({ path: path.join(outputDir, 'create-depth-mobile.png') })

  const reducedPage = await browser.newPage({ viewport: { width: 1200, height: 900 }, reducedMotion: 'reduce' })
  await reducedPage.goto('http://localhost:7102/', { waitUntil: 'domcontentloaded' })
  const reducedCanvas = reducedPage.locator('.comparison-depth-canvas')
  await reducedPage.waitForFunction(() => document.querySelector('.comparison-depth-canvas')?.getAttribute('data-ready') === 'true')
  const reducedFirst = await reducedCanvas.screenshot()
  await reducedPage.waitForTimeout(500)
  const reducedLater = await reducedCanvas.screenshot()
  assert.ok(reducedFirst.equals(reducedLater), 'Reduced motion should keep the depth scene static')
  await reducedPage.close()

  const fallbackBrowser = await chromium.launch({
    executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    headless: true,
    args: ['--disable-webgl'],
  })
  const fallbackPage = await fallbackBrowser.newPage({ viewport: { width: 1200, height: 900 } })
  await fallbackPage.goto('http://localhost:7102/', { waitUntil: 'domcontentloaded' })
  await fallbackPage.locator('.comparison-depth-poster').waitFor()
  assert.equal(await fallbackPage.locator('.comparison-depth-canvas').getAttribute('data-ready'), null)
  assert.ok(await fallbackPage.locator('.comparison-depth-poster').isVisible())
  await fallbackBrowser.close()

  assert.deepEqual(errors, [])
  console.log(JSON.stringify({ depthRenderer: 'webgl-depth', animatedPixels: 'changed', reducedMotion: 'static', webglFallback: 'poster', mobileWidth: 375, errors }, null, 2))
} finally {
  await browser.close()
}
