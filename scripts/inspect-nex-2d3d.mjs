import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

const appRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const outputDir = path.resolve(appRoot, '../visual-review/nex-2d3d')
await mkdir(outputDir, { recursive: true })

const browser = await chromium.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
})

try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1100 }, deviceScaleFactor: 1 })
  await page.goto('https://nexplayer.net/en/2d-to-3d', { waitUntil: 'domcontentloaded', timeout: 60_000 })
  await page.waitForTimeout(8_000)
  await writeFile(path.join(outputDir, 'page.html'), await page.content())

  const report = await page.evaluate(() => {
    const describe = (element) => {
      const style = getComputedStyle(element)
      const rect = element.getBoundingClientRect()
      return {
        tag: element.tagName,
        id: element.id,
        class: typeof element.className === 'string' ? element.className : '',
        text: element.childElementCount === 0 ? element.textContent?.trim().slice(0, 160) : '',
        src: element.currentSrc || element.src || '',
        rect: { x: Math.round(rect.x), y: Math.round(rect.y), width: Math.round(rect.width), height: Math.round(rect.height) },
        style: {
          position: style.position,
          objectFit: style.objectFit,
          objectPosition: style.objectPosition,
          clipPath: style.clipPath,
          maskImage: style.maskImage,
          transform: style.transform,
          transformOrigin: style.transformOrigin,
          filter: style.filter,
          opacity: style.opacity,
          zIndex: style.zIndex,
          backgroundImage: style.backgroundImage,
        },
        parent: element.parentElement ? {
          tag: element.parentElement.tagName,
          id: element.parentElement.id,
          class: typeof element.parentElement.className === 'string' ? element.parentElement.className : '',
        } : null,
      }
    }

    const all = [...document.querySelectorAll('*')]
    return {
      title: document.title,
      url: location.href,
      bodyText: document.body.innerText.slice(0, 10_000),
      images: [...document.images].map(describe),
      media: [...document.querySelectorAll('video,canvas')].map(describe),
      inputs: [...document.querySelectorAll('input')].map((element) => ({ ...describe(element), type: element.type, value: element.value, min: element.min, max: element.max })),
      layered: all.filter((element) => {
        const style = getComputedStyle(element)
        const className = typeof element.className === 'string' ? element.className.toLowerCase() : ''
        return style.clipPath !== 'none' || style.maskImage !== 'none' || /before|after|comparison|depth|slider|2d|3d/.test(className)
      }).map(describe),
    }
  })

  await writeFile(path.join(outputDir, 'report.json'), JSON.stringify(report, null, 2))
  await page.screenshot({ path: path.join(outputDir, 'full-page.png'), fullPage: true })

  const candidates = page.locator('img').filter({ hasNot: page.locator('[aria-hidden="true"]') })
  const count = await candidates.count()
  const captures = []
  for (let index = 0; index < count; index += 1) {
    const image = candidates.nth(index)
    const info = await image.evaluate((element) => ({ src: element.currentSrc, alt: element.alt, width: element.getBoundingClientRect().width, height: element.getBoundingClientRect().height }))
    if (info.width > 400 && info.height > 250) {
      await image.scrollIntoViewIfNeeded()
      await page.waitForTimeout(400)
      const file = `image-${index}.png`
      await image.screenshot({ path: path.join(outputDir, file) })
      captures.push({ index, ...info, file })
    }
  }
  console.log(JSON.stringify({ title: report.title, imageCount: report.images.length, layeredCount: report.layered.length, captures }, null, 2))
} finally {
  await browser.close()
}
