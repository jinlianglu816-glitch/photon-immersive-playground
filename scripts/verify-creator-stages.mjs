import assert from 'node:assert/strict'
import path from 'node:path'
import { chromium } from 'playwright'

const outputDir = path.resolve('./verification')
const browser = await chromium.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
})

try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1100 } })
  const errors = []
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  page.on('pageerror', (error) => errors.push(error.message))

  await page.goto('http://localhost:7102/', { waitUntil: 'domcontentloaded' })
  const studio = page.locator('.creator-studio')
  const earn = page.locator('.creator-earn')
  await studio.waitFor()
  await page.evaluate(() => document.fonts.ready)

  const createTab = page.getByRole('tab', { name: /Create/ })
  const publishTab = page.getByRole('tab', { name: /Publish/ })
  const convert = page.locator('.creation-format').filter({ hasText: '2D to 3D' })
  const spatial = page.locator('.creation-format').filter({ hasText: 'Native 3D' })
  const vr180 = page.locator('.creation-format').filter({ hasText: 'VR180' })

  assert.equal(await page.getByRole('tab').count(), 2)
  assert.equal(await page.getByRole('tab', { name: /Earn/ }).count(), 0)
  assert.equal(await page.locator('.creation-format').count(), 3)
  assert.equal(await page.locator('.photon-ai-section').count(), 0)
  assert.match(await studio.locator('h2').textContent(), /Photon Creator Center/)
  assert.equal(await convert.getAttribute('aria-pressed'), 'true')
  const copyBox = await page.locator('.studio-copy').boundingBox()
  const visualBox = await page.locator('.studio-visual').boundingBox()
  assert.ok(copyBox && visualBox && copyBox.x < visualBox.x, 'Desktop copy should be left of the visual')
  await page.waitForTimeout(250)
  await studio.screenshot({ path: path.join(outputDir, 'creator-stages-desktop-create.png') })

  await spatial.click()
  assert.equal(await spatial.getAttribute('aria-pressed'), 'true')
  await page.waitForFunction(() => {
    const image = document.querySelector('.studio-create-image')
    return image instanceof HTMLImageElement && image.complete && image.naturalWidth === 1152
  })
  await studio.screenshot({ path: path.join(outputDir, 'creator-stages-desktop-spatial.png') })

  await vr180.click()
  assert.equal(await vr180.getAttribute('aria-pressed'), 'true')
  await page.locator('.studio-vr-scene').waitFor()
  await page.waitForFunction(() => [...document.querySelectorAll('.studio-vr-scene img')].every((image) => image.complete && image.naturalWidth === 1152))
  await studio.screenshot({ path: path.join(outputDir, 'creator-stages-desktop-vr180.png') })

  await convert.click()
  await page.getByRole('slider', { name: 'Compare 2D and 3D depth' }).waitFor()
  await publishTab.click()
  assert.equal(await publishTab.getAttribute('aria-selected'), 'true')
  assert.match(await page.getByRole('tabpanel').textContent(), /Share your work with the XR community/)
  await page.waitForFunction(() => {
    const image = document.querySelector('.studio-stage-image')
    return image instanceof HTMLImageElement && image.complete && image.naturalWidth === 1600 && image.naturalHeight === 1200
  })
  await page.waitForTimeout(250)
  await studio.screenshot({ path: path.join(outputDir, 'creator-stages-desktop-publish.png') })

  await publishTab.focus()
  await page.keyboard.press('ArrowRight')
  assert.equal(await createTab.getAttribute('aria-selected'), 'true')
  await page.keyboard.press('End')
  assert.equal(await publishTab.getAttribute('aria-selected'), 'true')
  await page.keyboard.press('Home')
  assert.equal(await createTab.getAttribute('aria-selected'), 'true')

  assert.match(await earn.textContent(), /USD 100,000/)
  assert.match(await earn.textContent(), /Turn audience engagement into weekly rewards\./)
  assert.match(await earn.textContent(), /In 2027, Photon is expanding the program to support more 3D video creators\./)
  assert.equal(await earn.locator('.earn-reward span').count(), 0)
  assert.match(await earn.textContent(), /Learn more/)
  assert.equal(await earn.locator('.earn-learn-more').evaluate((element) => element.tagName), 'SPAN')
  const studioWidth = await studio.evaluate((element) => Math.round(element.getBoundingClientRect().width))
  const earnWidth = await earn.evaluate((element) => Math.round(element.getBoundingClientRect().width))
  assert.equal(studioWidth, 1280, 'Create + Publish should use the narrower 3-1 container')
  assert.equal(earnWidth, 1344, 'Earn should retain its wider 3-2 container')
  await page.waitForFunction(() => {
    const image = document.querySelector('.earn-media img')
    return image instanceof HTMLImageElement && image.complete && image.naturalWidth === 3200
  })
  await earn.screenshot({ path: path.join(outputDir, 'creator-stages-desktop-earn.png') })

  await page.setViewportSize({ width: 375, height: 812 })
  await page.reload({ waitUntil: 'domcontentloaded' })
  await page.locator('.creator-studio').waitFor()
  await page.evaluate(() => document.fonts.ready)
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 375)
  await page.waitForTimeout(250)
  await page.locator('.creator-studio').screenshot({ path: path.join(outputDir, 'creator-stages-mobile-create.png') })
  await page.getByRole('tab', { name: /Publish/ }).click()
  await page.waitForFunction(() => {
    const image = document.querySelector('.studio-stage-image')
    return image instanceof HTMLImageElement && image.complete && image.naturalWidth === 1600 && image.naturalHeight === 1200
  })
  const mobileVisual = await page.locator('.studio-visual-publish').boundingBox()
  assert.ok(mobileVisual && Math.abs(mobileVisual.width / mobileVisual.height - 4 / 3) < 0.02)
  await page.waitForTimeout(250)
  await page.locator('.creator-studio').screenshot({ path: path.join(outputDir, 'creator-stages-mobile-publish.png') })
  await page.locator('.creator-earn').screenshot({ path: path.join(outputDir, 'creator-stages-mobile-earn.png') })

  assert.deepEqual(errors, [])
  console.log(JSON.stringify({ stages: ['Create', 'Publish'], formats: ['2D to 3D', 'Native 3D', 'VR180'], earn: 'standalone', aiConvert: 'removed', keyboard: 'passed', mobileWidth: 375, errors }, null, 2))
} finally {
  await browser.close()
}
