// Use the same optional Playwright setup as check-dmz-map-workspace.cjs.
const assert = require('node:assert/strict')
const { chromium, devices } = require(process.env.PLAYWRIGHT_MODULE || 'playwright')
const base = process.argv[2] || 'http://127.0.0.1:3000'

async function scan(browser, paths, width) {
  const context = await browser.newContext({
    ...(width < 500 ? devices['iPhone 13'] : {}),
    viewport: { width, height: 850 }, reducedMotion: 'reduce',
  })
  const page = await context.newPage()
  const errors = []
  const where = () => width + ' ' + new URL(page.url()).pathname
  page.on('pageerror', error => errors.push(where() + ' ' + error.message))
  page.on('console', msg => {
    if (/hydration.*mismatch/i.test(msg.text())) errors.push(where() + ' ' + msg.text())
  })
  try {
    for (const path of paths) {
      const response = await page.goto(base + path, { timeout: 60000 })
      assert.equal(response.status(), 200, path)
      assert.equal(new URL(page.url()).pathname, path)
      await page.locator('.dmz--hub, .dmz-page, .fg-browser, .fg-upgrades, .tm-canvas, .map-guide .canvas').first().waitFor()
      await page.waitForFunction(() => document.querySelector('#__nuxt')?.__vue_app__)
      const info = await page.evaluate(async () => {
        await document.fonts.ready
        const badges = [...document.querySelectorAll('span, small, button')]
          .filter(el => el.getClientRects().length && /^(confirmed|verified|official)$/i.test(el.innerText.trim()))
        return {
          title: document.title,
          width: Math.max(innerWidth, document.documentElement.scrollWidth),
          badges: badges.map(el => el.innerText),
        }
      })
      if (!info.title || info.width > width + 1 || info.badges.length) errors.push(where() + ' ' + JSON.stringify(info))
    }
    assert.deepEqual(errors, [])
    console.log(width + 'px passed across ' + paths.length + ' DMZ routes')
  } finally { await context.close() }
}

async function main() {
  const { dmzPages, dmzLabPages, HAJIN_MAP_WORKSPACE } = await import('../shared/dmz.mjs')
  const paths = [...dmzPages, ...dmzLabPages].map(page => page.path).concat(HAJIN_MAP_WORKSPACE)
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_BIN || undefined })
  try {
    const results = await Promise.allSettled([320, 390, 1440].map(width => scan(browser, paths, width)))
    for (const result of results) if (result.status === 'rejected') { console.error(result.reason); process.exitCode = 1 }
  } finally { await browser.close() }
}
main().catch(error => { console.error(error); process.exitCode = 1 })
