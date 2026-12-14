import { spawn } from 'node:child_process'
import { mkdir } from 'node:fs/promises'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

const appRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const outputDir = path.resolve(appRoot, '../verification')
const viteBin = path.join(appRoot, 'node_modules/vite/bin/vite.js')
const origin = 'http://127.0.0.1:4178'
const chromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'

await mkdir(outputDir, { recursive: true })

const server = spawn(process.execPath, [viteBin, '--host', '127.0.0.1', '--port', '4178', '--strictPort'], {
  cwd: appRoot,
  stdio: ['ignore', 'pipe', 'pipe'],
})
let serverOutput = ''
server.stdout.on('data', (chunk) => { serverOutput += chunk.toString() })
server.stderr.on('data', (chunk) => { serverOutput += chunk.toString() })

async function waitForServer() {
  const deadline = Date.now() + 20_000
  while (Date.now() < deadline) {
    if (server.exitCode !== null) throw new Error(`Vite exited early:\n${serverOutput}`)
    try {
      const response = await fetch(origin)
      if (response.ok) return
    } catch {
      // The server is still starting.
    }
    await new Promise((resolve) => setTimeout(resolve, 200))
  }
  throw new Error(`Timed out waiting for Vite:\n${serverOutput}`)
}

async function stopServer() {
  if (server.exitCode !== null) return
  server.kill('SIGTERM')
  await Promise.race([
    new Promise((resolve) => server.once('exit', resolve)),
    new Promise((resolve) => setTimeout(resolve, 3_000)),
  ])
  if (server.exitCode === null) server.kill('SIGKILL')
}

let browser
try {
  await waitForServer()
  browser = await chromium.launch({ executablePath: chromePath, headless: true })
  const context = await browser.newContext({ deviceScaleFactor: 1 })
  const page = await context.newPage()
  const errors = []
  const badResponses = []

  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(`console: ${message.text()}`)
  })
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`))
  page.on('requestfailed', (request) => errors.push(`requestfailed: ${request.url()} ${request.failure()?.errorText}`))
  page.on('response', (response) => {
    if (response.url().startsWith(origin) && response.status() >= 400) {
      badResponses.push(`${response.status()} ${response.url()}`)
    }
  })

  const expectedLinks = [
    'https://vr.meta.me/s/2jRzrDN56WDMKEi',
    'https://apps.apple.com/us/app/photon-spatial-video-sharing/id6737469484?platform=vision',
    'https://play.google.com/store/apps/details?id=io.interdime.photon',
    'https://discord.com/invite/KdcpT6msXc',
    'https://www.youtube.com/@PhotonXR',
    'https://x.com/Photon3DVideos',
    'https://photon-xr.com/blog',
    'https://interdime.io/privacy_policy',
    'https://interdime.io/terms_of_service',
  ]

  const viewports = [
    { name: 'desktop', width: 1440, height: 1000 },
    { name: 'mobile', width: 390, height: 844 },
  ]
  const report = { viewports: {}, errors, badResponses }

  for (const viewport of viewports) {
    await page.setViewportSize({ width: viewport.width, height: viewport.height })
    await page.goto(origin, { waitUntil: 'networkidle' })
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(2_000)
    const initialVideoStates = await page.evaluate(() => [...document.querySelectorAll('video')].map((video) => ({
      src: video.currentSrc,
      paused: video.paused,
      currentTime: video.currentTime,
      readyState: video.readyState,
      networkState: video.networkState,
      error: video.error ? { code: video.error.code, message: video.error.message } : null,
    })))
    console.log(`${viewport.name} initial videos:`, JSON.stringify(initialVideoStates))
    for (const video of await page.locator('video').all()) {
      await video.scrollIntoViewIfNeeded()
      await video.evaluate((element) => element.play())
    }
    await page.waitForFunction(() => {
      const videos = [...document.querySelectorAll('video')]
      return videos.length === 2 && videos.every((video) => video.readyState >= 2 && !video.paused && video.currentTime > 0)
    }, null, { timeout: 20_000 })

    const measurements = await page.evaluate(() => {
      const scroller = document.querySelector('.min-h-0.overflow-y-auto')
      const heading = document.querySelector('h1')
      const header = document.querySelector('header')
      const headingStyle = heading ? getComputedStyle(heading) : null
      return {
        title: document.title,
        heading: heading?.textContent?.replace(/\s+/g, ' ').trim(),
        headingFont: headingStyle?.fontFamily,
        headingSize: headingStyle?.fontSize,
        headerHeight: header?.getBoundingClientRect().height,
        viewportWidth: window.innerWidth,
        documentWidth: document.documentElement.scrollWidth,
        scrollerWidth: scroller?.scrollWidth,
        scrollerClientWidth: scroller?.clientWidth,
        images: [...document.images].map((image) => ({ src: image.getAttribute('src'), loaded: image.complete && image.naturalWidth > 0 })),
        videos: [...document.querySelectorAll('video')].map((video) => ({
          src: video.currentSrc,
          muted: video.muted,
          playing: !video.paused && video.currentTime > 0,
          readyState: video.readyState,
        })),
        links: [...document.querySelectorAll('a')].map((anchor) => ({ href: anchor.href, target: anchor.target })),
      }
    })

    if (measurements.documentWidth > viewport.width || measurements.scrollerWidth > measurements.scrollerClientWidth) {
      throw new Error(`${viewport.name}: horizontal overflow detected: ${JSON.stringify(measurements)}`)
    }
    if (measurements.images.some((image) => !image.loaded)) {
      throw new Error(`${viewport.name}: unloaded image: ${JSON.stringify(measurements.images)}`)
    }
    for (const href of expectedLinks) {
      if (!measurements.links.some((link) => link.href === href)) throw new Error(`${viewport.name}: missing link ${href}`)
    }

    await page.locator('.min-h-0.overflow-y-auto').evaluate((element) => element.scrollTo({ top: 0 }))
    await page.waitForTimeout(250)
    await page.screenshot({ path: path.join(outputDir, `${viewport.name}-first-screen.png`) })

    for (const [buttonName, dialogTitle] of [
      ['Sign in', 'Sign in is not connected'],
      ['Start Creating', 'Creator Center preview'],
      ['Get Started', 'AI Convert preview'],
    ]) {
      await page.getByRole('button', { name: buttonName, exact: buttonName !== 'Get Started' }).click()
      await page.getByRole('dialog').waitFor({ state: 'visible' })
      const title = await page.getByRole('dialog').getByRole('heading').textContent()
      if (title !== dialogTitle) throw new Error(`${viewport.name}: wrong dialog for ${buttonName}: ${title}`)
      await page.keyboard.press('Escape')
      await page.getByRole('dialog').waitFor({ state: 'hidden' })
    }

    await page.evaluate(() => {
      const outer = document.querySelector('.h-screen')
      const scroller = document.querySelector('.min-h-0.overflow-y-auto')
      if (outer instanceof HTMLElement) {
        outer.style.height = 'auto'
        outer.style.overflow = 'visible'
      }
      if (scroller instanceof HTMLElement) scroller.style.overflow = 'visible'
    })
    await page.screenshot({ path: path.join(outputDir, `${viewport.name}-full-page.png`), fullPage: true })
    report.viewports[viewport.name] = measurements
  }

  if (errors.length || badResponses.length) throw new Error(JSON.stringify(report, null, 2))
  console.log(JSON.stringify(report, null, 2))
} finally {
  if (browser) await browser.close()
  await stopServer()
}
