import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

const appRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const outputDir = path.resolve(appRoot, '../reference-captures')
const browser = await chromium.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
})

try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 })
  await page.goto('https://nexplayer.net/en', { waitUntil: 'domcontentloaded', timeout: 60_000 })
  await page.waitForTimeout(4_000)
  const report = []
  for (const y of [1900, 2800, 3900, 5100, 6200, 7000]) {
    await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y)
    await page.waitForTimeout(900)
    await page.screenshot({ path: path.join(outputDir, `nex-scroll-${y}.png`) })
    report.push(await page.evaluate(() => ({
      scrollY,
      theater: [...document.querySelectorAll('[class*="WebTheater"]')].filter((element) => {
        const rect = element.getBoundingClientRect()
        const style = getComputedStyle(element)
        return rect.bottom > -300 && rect.top < innerHeight + 300 && style.display !== 'none' && Number(style.opacity) > 0.01
      }).slice(0, 35).map((element) => {
        const rect = element.getBoundingClientRect()
        const style = getComputedStyle(element)
        return {
          class: typeof element.className === 'string' ? element.className : '',
          text: element.textContent?.replace(/\s+/g, ' ').trim().slice(0, 120),
          rect: { x: Math.round(rect.x), y: Math.round(rect.y), width: Math.round(rect.width), height: Math.round(rect.height) },
          opacity: style.opacity,
          transform: style.transform,
          position: style.position,
        }
      }),
    })))
  }
  console.log(JSON.stringify(report, null, 2))
} finally {
  await browser.close()
}
