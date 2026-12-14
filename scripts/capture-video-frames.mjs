import path from 'node:path'
import { writeFile } from 'node:fs/promises'
import { chromium } from 'playwright'

const browser = await chromium.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
})

try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } })
  await page.goto('http://localhost:7102/', { waitUntil: 'domcontentloaded' })
  const video = page.locator('video[aria-label="Photon AI video conversion preview"]')
  await video.waitFor()
  await page.waitForFunction(() => {
    const element = document.querySelector('video[aria-label="Photon AI video conversion preview"]')
    return element instanceof HTMLVideoElement && element.readyState >= 2
  })

  for (const time of [2, 7, 10]) {
    const dataUrl = await video.evaluate((element, nextTime) => new Promise((resolve) => {
      const media = element
      media.pause()
      media.addEventListener('seeked', () => {
        const canvas = document.createElement('canvas')
        canvas.width = media.videoWidth
        canvas.height = media.videoHeight
        canvas.getContext('2d')?.drawImage(media, 0, 0)
        resolve(canvas.toDataURL('image/webp', 0.9))
      }, { once: true })
      media.currentTime = nextTime
    }), time)
    const filename = `creator-ai-${String(time).replace('.', '-')}.webp`
    await writeFile(path.resolve('public/assets', filename), Buffer.from(dataUrl.split(',')[1], 'base64'))
    console.log(`${filename}: extracted at native video resolution`)
  }
} finally {
  await browser.close()
}
