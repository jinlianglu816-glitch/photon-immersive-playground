import { mkdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

const appRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const outputDir = path.resolve(appRoot, '../reference-captures')
await mkdir(outputDir, { recursive: true })

const browser = await chromium.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
})

try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 })
  await page.goto('https://nexplayer.net/en', { waitUntil: 'domcontentloaded', timeout: 60_000 })
  await page.waitForTimeout(5_000)
  await page.screenshot({ path: path.join(outputDir, 'nex-hero.png') })

  const initial = await page.evaluate(() => {
    const describe = (element) => {
      if (!(element instanceof HTMLElement)) return null
      const style = getComputedStyle(element)
      const rect = element.getBoundingClientRect()
      return {
        tag: element.tagName,
        id: element.id,
        class: typeof element.className === 'string' ? element.className.slice(0, 400) : '',
        text: element.innerText?.replace(/\s+/g, ' ').trim().slice(0, 350),
        rect: { x: rect.x, y: rect.y, width: rect.width, height: rect.height },
        style: {
          position: style.position,
          background: style.background.slice(0, 500),
          color: style.color,
          font: style.font,
          transform: style.transform,
          opacity: style.opacity,
          filter: style.filter,
          backdropFilter: style.backdropFilter,
          animation: style.animation,
          transition: style.transition,
          overflow: style.overflow,
          zIndex: style.zIndex,
        },
      }
    }
    return {
      viewport: { width: innerWidth, height: innerHeight },
      body: describe(document.body),
      headings: [...document.querySelectorAll('h1,h2')].map(describe),
      sections: [...document.querySelectorAll('main > section, main > div, body > section')].slice(0, 20).map(describe),
      media: [...document.querySelectorAll('video,canvas,img')].slice(0, 40).map((element) => ({
        ...describe(element),
        src: element.currentSrc || element.src,
        poster: element.poster || null,
      })),
      animated: [...document.querySelectorAll('*')].filter((element) => {
        const style = getComputedStyle(element)
        return style.animationName !== 'none' || style.transform !== 'none'
      }).slice(0, 80).map(describe),
      bodyText: document.body.innerText.slice(0, 12_000),
    }
  })

  const scrollCaptures = []
  for (const y of [650, 1000, 1400]) {
    await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y)
    await page.waitForTimeout(1_200)
    await page.screenshot({ path: path.join(outputDir, `nex-scroll-${y}.png`) })
    scrollCaptures.push(await page.evaluate(() => ({
      scrollY,
      headings: [...document.querySelectorAll('h1,h2')].map((element) => {
        const rect = element.getBoundingClientRect()
        const style = getComputedStyle(element)
        return { text: element.textContent?.replace(/\s+/g, ' ').trim(), y: rect.y, opacity: style.opacity, transform: style.transform }
      }),
    })))
  }

  console.log(JSON.stringify({ initial, scrollCaptures }, null, 2))
} finally {
  await browser.close()
}
