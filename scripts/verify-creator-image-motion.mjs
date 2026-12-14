import assert from 'node:assert/strict'
import path from 'node:path'
import { chromium } from 'playwright'

const outputDir = path.resolve('../immersive-verification')
const browser = await chromium.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
})

const transformOf = (page, selector) => page.locator(selector).evaluate((image) => getComputedStyle(image).transform)

try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1100 } })
  const errors = []
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('response', (response) => {
    if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`)
  })

  await page.goto('http://localhost:7102/', { waitUntil: 'domcontentloaded' })
  await page.locator('.creator-studio').waitFor()
  await page.evaluate(() => document.fonts.ready)

  await page.locator('.creation-format').filter({ hasText: 'Native 3D' }).click()
  const spatialImage = '.studio-spatial-scene img'
  await page.waitForFunction((selector) => {
    const image = document.querySelector(selector)
    return image instanceof HTMLImageElement && image.complete && image.naturalWidth === 1152
  }, spatialImage)
  const spatialInitial = await transformOf(page, spatialImage)
  await page.waitForTimeout(800)
  assert.notEqual(await transformOf(page, spatialImage), spatialInitial, 'Native 3D push-in did not animate')

  await page.locator('.creation-format').filter({ hasText: 'VR180' }).click()
  const vrImage = '.studio-vr-scene img'
  await page.waitForFunction((selector) => {
    const image = document.querySelector(selector)
    return image instanceof HTMLImageElement && image.complete && image.naturalWidth === 1152
  }, vrImage)
  assert.equal(await page.locator(vrImage).count(), 1)
  assert.equal(await page.getByRole('slider', { name: /VR180 panoramic view/ }).count(), 0)
  const vrInitial = await transformOf(page, vrImage)
  await page.waitForTimeout(800)
  assert.notEqual(await transformOf(page, vrImage), vrInitial, 'VR180 original panoramic motion did not animate')
  await page.locator('.creator-studio').screenshot({ path: path.join(outputDir, 'creator-vr180-new-desktop.png') })

  await page.setViewportSize({ width: 375, height: 812 })
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 375)
  await page.locator('.studio-vr-scene').evaluate((element) => {
    window.scrollTo({ top: element.getBoundingClientRect().top + window.scrollY - 96 })
  })
  await page.waitForTimeout(200)
  await page.screenshot({ path: path.join(outputDir, 'creator-vr180-new-mobile.png') })

  const reducedPage = await browser.newPage({ viewport: { width: 1440, height: 1100 }, reducedMotion: 'reduce' })
  await reducedPage.goto('http://localhost:7102/', { waitUntil: 'domcontentloaded' })
  await reducedPage.locator('.creation-format').filter({ hasText: 'Native 3D' }).click()
  assert.equal(await reducedPage.locator(spatialImage).evaluate((image) => getComputedStyle(image).animationName), 'none')
  await reducedPage.locator('.creation-format').filter({ hasText: 'VR180' }).click()
  assert.equal(await reducedPage.locator(vrImage).evaluate((image) => getComputedStyle(image).animationName), 'none')
  await reducedPage.close()

  assert.deepEqual(errors, [])
  console.log(JSON.stringify({ native3d: 'animated', vr180: 'original-restored', reducedMotion: 'passed', mobileWidth: 375, errors }, null, 2))
} finally {
  await browser.close()
}
