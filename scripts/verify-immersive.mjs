import { spawn } from 'node:child_process'
import { mkdir } from 'node:fs/promises'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

const appRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const outputDir = path.resolve(appRoot, '../immersive-verification')
const origin = 'http://127.0.0.1:4181'
await mkdir(outputDir, { recursive: true })

const server = spawn('python3', ['-m', 'http.server', '4181', '--bind', '127.0.0.1', '--directory', 'dist'], {
  cwd: appRoot,
  stdio: ['ignore', 'pipe', 'pipe'],
})
let serverLog = ''
server.stdout.on('data', (chunk) => { serverLog += chunk.toString() })
server.stderr.on('data', (chunk) => { serverLog += chunk.toString() })

async function waitForServer() {
  const deadline = Date.now() + 15_000
  while (Date.now() < deadline) {
    if (server.exitCode !== null) throw new Error(`Static server exited: ${serverLog}`)
    try {
      if ((await fetch(origin)).ok) return
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 200))
  }
  throw new Error('Static server did not start')
}

async function stopServer() {
  if (server.exitCode !== null) return
  server.kill('SIGTERM')
  await Promise.race([
    new Promise((resolve) => server.once('exit', resolve)),
    new Promise((resolve) => setTimeout(resolve, 2_000)),
  ])
  if (server.exitCode === null) server.kill('SIGKILL')
}

let browser
try {
  await waitForServer()
  browser = await chromium.launch({
    executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    headless: true,
  })
  const context = await browser.newContext({ deviceScaleFactor: 1 })
  const page = await context.newPage()
  const errors = []
  const badResponses = []
  const mediaAborts = []
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(`console: ${message.text()}`)
  })
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`))
  page.on('requestfailed', (request) => {
    const message = `requestfailed: ${request.url()} ${request.failure()?.errorText}`
    // Chromium cancels in-flight media range requests during navigation; actual playback is asserted below.
    if (request.resourceType() === 'media' && request.failure()?.errorText === 'net::ERR_ABORTED') {
      mediaAborts.push(message)
    } else {
      errors.push(message)
    }
  })
  page.on('response', (response) => {
    if (response.url().startsWith(origin) && response.status() >= 400) badResponses.push(`${response.status()} ${response.url()}`)
  })

  const report = { breakpoints: {}, scenes: {}, errors, badResponses, mediaAborts }
  const breakpoints = [
    { name: 'mobile-375', width: 375, height: 812 },
    { name: 'tablet-768', width: 768, height: 1024 },
    { name: 'desktop-1024', width: 1024, height: 768 },
    { name: 'desktop-1440', width: 1440, height: 1000 },
  ]

  for (const breakpoint of breakpoints) {
    await page.setViewportSize({ width: breakpoint.width, height: breakpoint.height })
    await page.goto(origin, { waitUntil: 'domcontentloaded' })
    await page.locator('.immersive-page').waitFor()
    await page.evaluate(() => document.fonts.ready)
    await page.waitForFunction(() => [...document.images].filter((image) => image.loading !== 'lazy').every((image) => image.complete))
    const metrics = await page.evaluate(() => {
      const badges = [...document.querySelectorAll('a[aria-label^="Download Photon"]')]
      return {
        viewport: innerWidth,
        documentWidth: document.documentElement.scrollWidth,
        bodyWidth: document.body.scrollWidth,
        headingSize: getComputedStyle(document.querySelector('h1')).fontSize,
        badgeHeights: badges.map((badge) => badge.getBoundingClientRect().height),
        heroHeight: document.querySelector('.immersive-hero').getBoundingClientRect().height,
        navigationHeight: document.querySelector('.immersive-nav').getBoundingClientRect().height,
        offenders: [...document.querySelectorAll('body *')].filter((element) => {
          const rect = element.getBoundingClientRect()
          return rect.right > innerWidth + 1 && rect.width > 0 && getComputedStyle(element).position !== 'fixed'
        }).slice(0, 20).map((element) => ({
          tag: element.tagName,
          class: typeof element.className === 'string' ? element.className.slice(0, 180) : '',
          right: Math.round(element.getBoundingClientRect().right),
          width: Math.round(element.getBoundingClientRect().width),
        })),
      }
    })
    if (metrics.documentWidth > breakpoint.width || metrics.bodyWidth > breakpoint.width) {
      throw new Error(`${breakpoint.name}: horizontal overflow ${JSON.stringify(metrics)}`)
    }
    if (metrics.badgeHeights.some((height) => height < 44)) {
      throw new Error(`${breakpoint.name}: badge touch target below 44px ${JSON.stringify(metrics)}`)
    }
    await page.screenshot({ path: path.join(outputDir, `${breakpoint.name}-hero.png`) })
    if (breakpoint.name === 'mobile-375') {
      for (const [name, selector] of [
        ['mobile-creator-dark', '.immersive-creator-bridge'],
        ['mobile-ai-dark', '.photon-ai-section'],
        ['mobile-footer-dark', '.immersive-page > footer'],
      ]) {
        await page.locator(selector).evaluate((element) => {
          window.scrollTo({ top: element.getBoundingClientRect().top + scrollY, behavior: 'instant' })
        })
        await page.waitForTimeout(350)
        await page.screenshot({ path: path.join(outputDir, `${name}.png`) })
      }
    }
    report.breakpoints[breakpoint.name] = metrics
  }

  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.goto(origin, { waitUntil: 'domcontentloaded' })
  await page.locator('.immersive-page').waitFor()
  await page.evaluate(() => document.fonts.ready)

  async function captureScene(name, y) {
    await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y)
    await page.waitForTimeout(700)
    const state = await page.evaluate(() => {
      const read = (selector) => {
        const element = document.querySelector(selector)
        if (!element) return null
        const style = getComputedStyle(element)
        return { opacity: style.opacity, transform: style.transform }
      }
      const video = document.querySelector('video[data-theater-video]')
      return {
        scrollY,
        heroCopy: read('[data-hero-copy]'),
        farLayer: read('[data-far-scroll]'),
        theaterTitle: read('[data-theater-title]'),
        theaterFrame: read('[data-theater-frame]'),
        theaterVideo: read('video[data-theater-video]'),
        videoPlaying: video instanceof HTMLVideoElement && !video.paused && video.currentTime > 0,
      }
    })
    await page.screenshot({ path: path.join(outputDir, `${name}.png`) })
    report.scenes[name] = state
  }

  await captureScene('desktop-hero-exit', 560)
  await captureScene('desktop-theater-arrival', 1250)
  await captureScene('desktop-theater-lit', 2300)
  await captureScene('desktop-creator-transition', 3700)

  async function captureDarkSection(name, selector) {
    await page.locator(selector).evaluate((element) => {
      window.scrollTo({ top: element.getBoundingClientRect().top + scrollY, behavior: 'instant' })
    })
    await page.waitForTimeout(400)
    await page.screenshot({ path: path.join(outputDir, `${name}.png`) })
  }

  await captureDarkSection('desktop-creator-dark', '.immersive-creator-bridge')
  await captureDarkSection('desktop-ai-dark', '.photon-ai-section')
  await captureDarkSection('desktop-footer-dark', '.immersive-page > footer')

  const frameRate = await page.evaluate(() => new Promise((resolve) => {
    const start = performance.now()
    let frames = 0
    function tick(now) {
      const progress = Math.min((now - start) / 1600, 1)
      window.scrollTo(0, 1120 + progress * 1200)
      frames += 1
      if (progress < 1) requestAnimationFrame(tick)
      else resolve(Math.round(frames * 1000 / (now - start)))
    }
    requestAnimationFrame(tick)
  }))
  report.averageScrollFps = frameRate

  await page.evaluate(() => window.scrollTo(0, 0))
  await page.getByRole('button', { name: 'Sign in', exact: true }).click()
  await page.getByRole('dialog').waitFor({ state: 'visible' })
  await page.keyboard.press('Escape')
  await page.getByRole('dialog').waitFor({ state: 'hidden' })
  report.afterDialog = await page.evaluate(() => ({
    rootAriaHidden: document.getElementById('root')?.getAttribute('aria-hidden'),
    buttons: [...document.querySelectorAll('button')].map((button) => button.textContent?.trim()),
  }))

  await page.getByRole('button', { name: 'Original', exact: true }).click()
  await page.locator('.immersive-page').waitFor({ state: 'detached' })
  await page.getByRole('heading', { name: 'Create, Share and Explore Spatial Videos' }).waitFor()
  if (!page.url().includes('view=original')) throw new Error('Original version URL was not set')
  report.originalSwitch = await page.evaluate(() => ({
    url: location.href,
    originalHeader: Boolean(document.querySelector('header')),
    immersivePage: Boolean(document.querySelector('.immersive-page')),
    originalCreator: Boolean(document.querySelector('img[src="/assets/laptop.png"]')),
    newCreatorAbsent: !document.querySelector('.immersive-creator'),
  }))
  if (!report.originalSwitch.originalHeader || report.originalSwitch.immersivePage || !report.originalSwitch.originalCreator || !report.originalSwitch.newCreatorAbsent) {
    throw new Error(`Version switch did not finish: ${JSON.stringify(report.originalSwitch)}`)
  }
  await page.getByRole('button', { name: 'Immersive', exact: true }).click()
  await page.locator('.immersive-page').waitFor()

  report.resources = await page.evaluate(() => {
    const entries = performance.getEntriesByType('resource')
    return {
      count: entries.length,
      transferBytes: entries.reduce((total, entry) => total + (entry.transferSize || 0), 0),
      decodedBytes: entries.reduce((total, entry) => total + (entry.decodedBodySize || 0), 0),
    }
  })

  const reducedContext = await browser.newContext({
    viewport: { width: 375, height: 812 },
    reducedMotion: 'reduce',
  })
  const reducedPage = await reducedContext.newPage()
  await reducedPage.goto(origin, { waitUntil: 'domcontentloaded' })
  await reducedPage.locator('.immersive-page').waitFor()
  report.reducedMotion = await reducedPage.evaluate(() => ({
    heroAnimation: getComputedStyle(document.querySelector('.hero-breathe')).animationName,
    particleAnimation: getComputedStyle(document.querySelector('.hero-particle')).animationName,
    theaterVideoOpacity: getComputedStyle(document.querySelector('video[data-theater-video]')).opacity,
    theaterVideoPaused: document.querySelector('video[data-theater-video]').paused,
    theaterVideoControls: document.querySelector('video[data-theater-video]').controls,
    documentWidth: document.documentElement.scrollWidth,
  }))
  await reducedContext.close()

  if (errors.length || badResponses.length) throw new Error(JSON.stringify(report, null, 2))
  console.log(JSON.stringify(report, null, 2))
} finally {
  if (browser) await browser.close()
  await stopServer()
}
