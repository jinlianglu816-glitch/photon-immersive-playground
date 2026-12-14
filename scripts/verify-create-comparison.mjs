import assert from 'node:assert/strict'
import path from 'node:path'
import { chromium } from 'playwright'

const outputDir = path.resolve('../immersive-verification')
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
  const range = page.getByRole('slider', { name: 'Compare 2D and 3D depth' })
  await range.waitFor()
  await page.evaluate(() => document.fonts.ready)
  assert.equal(await range.inputValue(), '50')

  await range.focus()
  await page.keyboard.press('ArrowRight')
  assert.equal(await range.inputValue(), '51')
  await page.keyboard.press('Home')
  assert.equal(await range.inputValue(), '0')
  await page.keyboard.press('End')
  assert.equal(await range.inputValue(), '100')
  await page.keyboard.press('Home')

  const desktopBounds = await page.locator('.creator-comparison').boundingBox()
  assert.ok(desktopBounds)
  await page.mouse.move(desktopBounds.x + desktopBounds.width * 0.5, desktopBounds.y + desktopBounds.height * 0.5)
  await page.mouse.down()
  await page.mouse.move(desktopBounds.x + desktopBounds.width * 0.75, desktopBounds.y + desktopBounds.height * 0.5, { steps: 12 })
  await page.mouse.up()
  const draggedValue = Number(await range.inputValue())
  assert.ok(draggedValue >= 65 && draggedValue <= 85, `Unexpected drag value: ${draggedValue}`)
  const clipPath = await page.locator('.comparison-spatial').evaluate((element) => getComputedStyle(element).clipPath)
  assert.ok(clipPath.includes(`${draggedValue}%`))
  await page.locator('.creator-studio').screenshot({ path: path.join(outputDir, 'create-comparison-desktop.png') })

  const mobileContext = await browser.newContext({
    viewport: { width: 375, height: 812 },
    hasTouch: true,
    isMobile: true,
  })
  const mobilePage = await mobileContext.newPage()
  await mobilePage.goto('http://localhost:7102/', { waitUntil: 'domcontentloaded' })
  const mobileRange = mobilePage.getByRole('slider', { name: 'Compare 2D and 3D depth' })
  await mobileRange.waitFor()
  await mobilePage.evaluate(() => document.fonts.ready)
  await mobilePage.locator('.creator-comparison').scrollIntoViewIfNeeded()
  const mobileBounds = await mobilePage.locator('.creator-comparison').boundingBox()
  assert.ok(mobileBounds)
  await mobilePage.touchscreen.tap(mobileBounds.x + mobileBounds.width * 0.3, mobileBounds.y + mobileBounds.height * 0.5)
  const touchValue = Number(await mobileRange.inputValue())
  assert.ok(touchValue >= 15 && touchValue <= 45, `Unexpected touch value: ${touchValue}`)
  assert.equal(await mobilePage.evaluate(() => document.documentElement.scrollWidth), 375)
  await mobilePage.locator('.creator-studio').screenshot({ path: path.join(outputDir, 'create-comparison-mobile.png') })
  await mobileContext.close()

  assert.deepEqual(errors, [])
  console.log(JSON.stringify({ keyboard: 'passed', draggedValue, clipPath, touchValue, mobileWidth: 375, errors }, null, 2))
} finally {
  await browser.close()
}
