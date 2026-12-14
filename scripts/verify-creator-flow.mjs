import assert from 'node:assert/strict'
import path from 'node:path'
import { chromium } from 'playwright'

const outputDir = path.resolve('../immersive-verification')
const browser = await chromium.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
})

try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1000 },
    reducedMotion: 'reduce',
  })
  await page.goto('http://localhost:7102/', { waitUntil: 'domcontentloaded' })
  await page.locator('.creator-studio').waitFor()
  await page.evaluate(() => document.fonts.ready)

  await page.evaluate(() => {
    const studio = document.querySelector('.creator-studio')
    if (!studio) throw new Error('Creator Center not found')
    const bottom = studio.getBoundingClientRect().bottom + window.scrollY
    window.scrollTo({ top: bottom - window.innerHeight * 0.48 })
  })
  await page.waitForTimeout(250)
  await page.screenshot({ path: path.join(outputDir, 'creator-stages-desktop-transition.png') })

  await page.setViewportSize({ width: 375, height: 812 })
  await page.reload({ waitUntil: 'domcontentloaded' })
  await page.locator('.creator-studio').waitFor()
  await page.evaluate(() => document.fonts.ready)
  await page.evaluate(() => {
    const title = document.querySelector('#immersive-creator-title')
    if (!title) throw new Error('Creator Center title not found')
    window.scrollTo({ top: title.getBoundingClientRect().top + window.scrollY - 104 })
  })
  await page.waitForTimeout(250)

  const titleBox = await page.locator('#immersive-creator-title').boundingBox()
  assert.ok(titleBox && titleBox.y >= 90, `Mobile title is obscured: y=${titleBox?.y}`)
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 375)
  await page.screenshot({ path: path.join(outputDir, 'creator-stages-mobile-viewport.png') })

  await page.evaluate(() => {
    const studio = document.querySelector('.creator-studio')
    if (!studio) throw new Error('Creator Center not found')
    const bottom = studio.getBoundingClientRect().bottom + window.scrollY
    window.scrollTo({ top: bottom - window.innerHeight * 0.34 })
  })
  await page.waitForTimeout(250)
  await page.screenshot({ path: path.join(outputDir, 'creator-stages-mobile-transition.png') })

  console.log(JSON.stringify({ desktopTransition: 'captured', mobileTitleY: Math.round(titleBox.y), mobileWidth: 375 }, null, 2))
} finally {
  await browser.close()
}
