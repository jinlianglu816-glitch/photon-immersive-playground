import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { mkdir, readFile } from 'node:fs/promises'
import path from 'node:path'
import { chromium } from 'playwright'

const root = path.resolve('./dist')
const outputDir = path.resolve('./verification')
await mkdir(outputDir, { recursive: true })
const contentTypes = {
  '.css': 'text/css',
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
}
const server = createServer(async (request, response) => {
  try {
    const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname)
    const filePath = path.join(root, pathname === '/' ? 'index.html' : pathname.slice(1))
    if (!filePath.startsWith(`${root}${path.sep}`) && filePath !== path.join(root, 'index.html')) {
      response.writeHead(403).end()
      return
    }
    const body = await readFile(filePath)
    response.writeHead(200, { 'Content-Type': contentTypes[path.extname(filePath)] ?? 'application/octet-stream' })
    response.end(body)
  } catch {
    response.writeHead(404).end()
  }
})
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
const { port } = server.address()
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
  page.on('response', (response) => {
    if (response.status() === 404) errors.push(`404 ${response.url()}`)
  })

  await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: 'networkidle' })
  await page.evaluate(() => document.fonts.ready)
  const nav = page.locator('.immersive-nav')
  const download = page.getByRole('link', { name: 'Download Photon on Meta Quest', exact: true })
  const tryCreator = page.getByRole('button', { name: 'Try Creator Center', exact: true })
  assert.equal(await page.locator('.intro-downloads').count(), 0)
  assert.equal(await page.getByRole('button', { name: 'Sign in', exact: true }).count(), 0)
  assert.equal(await download.getAttribute('href'), 'https://vr.meta.me/s/2jRzrDN56WDMKEi')
  assert.equal(await download.getAttribute('target'), '_blank')
  assert.match(await download.textContent(), /Download Photon on Meta Quest/)
  await tryCreator.click()
  await page.getByRole('dialog').waitFor()
  assert.match(await page.getByRole('dialog').textContent(), /Creator Center preview/)
  await page.keyboard.press('Escape')
  await page.getByRole('dialog').waitFor({ state: 'hidden' })
  const darkStyles = await nav.evaluate((element) => {
    const style = getComputedStyle(element)
    return {
      backgroundColor: style.backgroundColor,
      backdropFilter: style.backdropFilter,
      brandColor: getComputedStyle(element.querySelector('.immersive-brand')).color,
      downloadColor: getComputedStyle(element.querySelector('.immersive-download')).color,
    }
  })
  assert.equal(darkStyles.backgroundColor, 'rgba(0, 0, 0, 0)')
  assert.match(darkStyles.backdropFilter, /blur\(20px\)/)
  assert.equal(darkStyles.brandColor, 'rgb(243, 245, 251)')
  assert.equal(await nav.evaluate((element) => element.classList.contains('immersive-nav-on-light')), false)
  await page.screenshot({ path: path.join(outputDir, 'navigation-dark-desktop.png') })
  await nav.screenshot({ path: path.join(outputDir, 'navigation-dark-detail.png') })

  await page.locator('.creator-studio').evaluate((element) => element.scrollIntoView({ block: 'start' }))
  await page.waitForFunction(() => document.querySelector('.immersive-nav')?.classList.contains('immersive-nav-on-light'))
  await page.waitForFunction(() => getComputedStyle(document.querySelector('.immersive-brand')).color === 'rgb(29, 30, 34)')
  const lightStyles = await nav.evaluate((element) => ({
    backgroundColor: getComputedStyle(element).backgroundColor,
    brandColor: getComputedStyle(element.querySelector('.immersive-brand')).color,
    downloadColor: getComputedStyle(element.querySelector('.immersive-download')).color,
    downloadBackground: getComputedStyle(element.querySelector('.immersive-download')).backgroundColor,
  }))
  assert.equal(lightStyles.backgroundColor, 'rgba(0, 0, 0, 0)')
  assert.equal(lightStyles.brandColor, 'rgb(29, 30, 34)')
  assert.equal(lightStyles.downloadColor, 'rgb(242, 240, 235)')
  assert.equal(lightStyles.downloadBackground, 'rgb(29, 30, 34)')
  await page.screenshot({ path: path.join(outputDir, 'navigation-light-desktop.png') })
  await nav.screenshot({ path: path.join(outputDir, 'navigation-light-detail.png') })

  await page.setViewportSize({ width: 375, height: 812 })
  await page.reload({ waitUntil: 'domcontentloaded' })
  await page.evaluate(() => document.fonts.ready)
  await page.waitForFunction(() => !document.querySelector('.immersive-nav')?.classList.contains('immersive-nav-on-light'))
  await page.waitForFunction(() => getComputedStyle(document.querySelector('.immersive-brand')).color === 'rgb(243, 245, 251)')
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 375)
  const mobileDownload = await page.locator('.immersive-download').boundingBox()
  assert.ok(mobileDownload && mobileDownload.height >= 44)
  await page.screenshot({ path: path.join(outputDir, 'navigation-dark-mobile.png') })
  await page.locator('.creator-studio').evaluate((element) => element.scrollIntoView({ block: 'start' }))
  await page.waitForFunction(() => document.querySelector('.immersive-nav')?.classList.contains('immersive-nav-on-light'))
  await page.waitForFunction(() => getComputedStyle(document.querySelector('.immersive-brand')).color === 'rgb(29, 30, 34)')
  await page.waitForFunction(() => getComputedStyle(document.querySelector('.immersive-download')).backgroundColor === 'rgb(29, 30, 34)')
  await page.waitForFunction(() => getComputedStyle(document.querySelector('.immersive-try-creator')).color === 'rgb(29, 30, 34)')
  assert.equal(await page.locator('.immersive-brand').evaluate((element) => getComputedStyle(element).color), 'rgb(29, 30, 34)')
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 375)
  await page.screenshot({ path: path.join(outputDir, 'navigation-light-mobile.png') })

  for (const width of [640, 768, 1024, 1100]) {
    await page.setViewportSize({ width, height: 900 })
    await page.evaluate(() => window.scrollTo(0, 0))
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width)
    const navBox = await nav.boundingBox()
    const downloadBox = await download.boundingBox()
    assert.ok(navBox && downloadBox && downloadBox.x + downloadBox.width <= navBox.x + navBox.width)
  }

  assert.deepEqual(errors, [])
  console.log(JSON.stringify({ darkStyles, lightStyles, mobile: { viewport: 375, horizontalOverflow: false, downloadHeight: mobileDownload.height }, responsive: [640, 768, 1024, 1100], errors }, null, 2))
} finally {
  await browser.close()
  await new Promise((resolve) => server.close(resolve))
}
