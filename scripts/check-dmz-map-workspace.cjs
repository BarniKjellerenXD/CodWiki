// Browser smoke test for a running build. Playwright is optional:
// PLAYWRIGHT_MODULE=/path/to/playwright CHROMIUM_BIN=/usr/bin/chromium \
//   node scripts/check-dmz-map-workspace.cjs http://127.0.0.1:3000
const assert = require('node:assert/strict')
const { chromium, devices } = require(process.env.PLAYWRIGHT_MODULE || 'playwright')

const base = process.argv[2] || 'http://127.0.0.1:3000'
const path = '/dmz/hajin/map'
const map = page => page.locator('.tm-canvas')
const workspacePanel = page => page.getByRole('complementary', { name: 'Tac-Map filters and results' })
const filters = page => page.locator('.tm-workspace-filters')
const closePanel = page => page.getByRole('button', { name: 'Hide map panel' })
const search = page => page.getByRole('searchbox', { name: 'Search the Tac-Map' })
const openMap = page => page.getByRole('link', { name: 'Open full map in a new tab' })
const grid = page => page.getByRole('button', { name: 'Grid squares', exact: true })

async function ready(page) {
  await page.waitForFunction(() => document.querySelector('.tm-canvas img.leaflet-image-layer')?.naturalWidth > 0)
}

async function credits(scope) {
  const disclosure = scope.locator('details.tm-credits')
  await disclosure.locator('summary').click()
  for (const href of [
    'https://www.callofduty.com/guides/modernwarfare4/dmz-maps/hajin',
    'https://dmzmap.net/hajin',
    'https://dmzhub.gg/maps/hajin',
    'https://codcentral.net/blog/mw4-dmz-map/#every-bank-in-hajin',
  ]) await disclosure.locator(`a[href="${href}"]`).waitFor()
  await disclosure.locator('summary').click()
}

async function verifyBuildings(page) {
  const pin = id => page.locator(`[data-pin="${id}"]`)
  const bankChip = page.locator('[data-find="banks"]')
  assert.match(await bankChip.innerText(), /Banks\s*6/)
  await bankChip.click()
  await pin('bank-wolves-stadium-north').waitFor({ state: 'attached' })
  assert.equal(await page.locator('[data-pin^="bank-"]').count(), 5)
  assert.equal(await pin('hanex-bank').locator('.tm-pin--bank').count(), 1)
  assert.equal(await pin('hanex-branch-vault-songdo-wharf').count(), 0)
  await pin('bank-wolves-stadium-north').press('Enter')
  const card = page.getByRole('region', { name: 'Selected place' })
  await card.getByRole('heading', { name: /north of wolves stadium/i }).waitFor()
  assert.match(await card.innerText(), /Square G7/i)
  assert.match(await card.innerText(), /branch building.*vault entrance is unmarked/i)
  assert.equal(await card.locator('a[href="https://dmzhub.gg/maps/hajin"]').count(), 1)

  // The old vault URL still works and never stacks a branch pin on the vault.
  await page.goto(base + path + '?pin=hanex-branch-vault-songdo-wharf&layer=bank')
  await ready(page)
  const report = page.getByRole('region', { name: 'Selected site' })
  await report.getByRole('heading', { name: /songdo wharf/i }).waitFor()
  assert.match(await report.innerText(), /I7/)
  assert.equal(await pin('bank-songdo-wharf-north').count(), 0)
  await filters(page).click()
  await credits(workspacePanel(page))
  await page.locator('[data-find="fires"]').click()
  await pin('fire-e4').waitFor({ state: 'attached' })
  assert.equal(await page.locator('[data-pin^="fire-"]').count(), 6)
  assert.match(await pin('fire-e4').getAttribute('aria-label'), /square E4/)
  await page.locator('[data-find="clinics"]').click()
  await pin('clinic-b7').waitFor({ state: 'attached' })
  assert.equal(await page.locator('[data-pin^="clinic-"]').count(), 9)
}

async function mapGeometry(page, docked) {
  const size = await map(page).evaluate(el => {
    const rect = el.getBoundingClientRect()
    const frame = getComputedStyle(el.parentElement)
    return {
      x: rect.x, y: rect.y, width: rect.width, height: rect.height,
      viewportWidth: innerWidth, viewportHeight: innerHeight,
      documentHeight: document.documentElement.scrollHeight,
      border: frame.borderTopWidth, radius: frame.borderRadius,
      nativeFullscreen: Boolean(document.fullscreenElement),
    }
  })
  assert.equal(size.x, 0)
  assert.equal(size.y, 0)
  assert.equal(size.height, size.viewportHeight)
  assert.equal(size.documentHeight, size.viewportHeight)
  assert.equal(size.border, '0px')
  assert.equal(size.radius, '0px')
  assert.equal(size.nativeFullscreen, false)
  if (docked) assert.ok(size.width < size.viewportWidth - 220, JSON.stringify(size))
  else assert.equal(size.width, size.viewportWidth)
}

async function run() {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_BIN || undefined })
  const errors = []
  const watch = context => context.on('page', page => page.on('pageerror', error => errors.push(error.message)))
  try {
    const desktop = await browser.newContext({ viewport: { width: 1440, height: 920 }, reducedMotion: 'reduce' })
    watch(desktop)
    const inline = await desktop.newPage()
    await inline.goto(base + '/dmz/hajin#map')
    await ready(inline)
    await grid(inline).click()
    assert.equal(await grid(inline).getAttribute('aria-pressed'), 'false')
    const priorUrl = inline.url()
    const [mapTab] = await Promise.all([inline.waitForEvent('popup'), openMap(inline).click()])
    await ready(mapTab)
    assert.equal(inline.url(), priorUrl)
    assert.equal(new URL(mapTab.url()).pathname, path)
    assert.equal(await mapTab.evaluate(() => window.opener), null)
    assert.equal(await mapTab.getByRole('navigation', { name: 'DMZ stations' }).count(), 0)
    assert.equal(await grid(mapTab).getAttribute('aria-pressed'), 'false')
    await workspacePanel(mapTab).getByRole('heading', { name: 'Map filters' }).waitFor()
    await mapGeometry(mapTab, true)
    await closePanel(mapTab).click()
    await workspacePanel(mapTab).waitFor({ state: 'hidden' })
    assert.ok(await filters(mapTab).evaluate(el => el === document.activeElement))
    await mapGeometry(mapTab, false)
    await filters(mapTab).click()
    assert.equal(await mapTab.locator('.tm-rating').count(), 0)
    await mapTab.getByRole('button', { name: 'Threat', exact: true }).click()
    await mapTab.locator('.tm-rating-key').waitFor()
    assert.equal(await mapTab.locator('.tm-rating.is-major').count(), 13)
    assert.equal(await mapTab.locator('.tm-zone, .tm-zone-edge').count(), 0)
    assert.match(await mapTab.locator('.tm-rating-key').innerText(), /AI threat.*change in play/i)
    assert.equal(await mapTab.locator('[data-pin="the-grid"] .tm-glyph').innerText(), '5')
    await workspacePanel(mapTab).getByRole('heading', { name: 'Threat levels' }).waitFor()
    const low = workspacePanel(mapTab).getByRole('button', { name: /^Low/ })
    const before = await low.getAttribute('aria-pressed')
    await low.click()
    assert.notEqual(await low.getAttribute('aria-pressed'), before)
    assert.equal(await mapTab.locator('[data-pin="songdo-wharf"] .tm-rating').count(), 0)
    await low.click()
    const clinics = workspacePanel(mapTab).locator('[data-find="clinics"]')
    await clinics.click()
    await mapTab.locator('[data-pin="clinic-b7"]').waitFor({ state: 'attached' })
    assert.equal(await mapTab.locator('.tm-rating.is-major').count(), 13)
    await clinics.click()
    await mapTab.getByRole('button', { name: 'Map', exact: true }).click()
    await mapTab.waitForURL(url => !url.searchParams.has('view'))
    await search(mapTab).fill('security station')
    await search(mapTab).press('Enter')
    await mapTab.getByRole('region', { name: 'Selected site' }).getByRole('heading', { name: /secondary control room/i }).waitFor()
    assert.equal(new URL(mapTab.url()).searchParams.get('pin'), 'the-citadel-secondary-control-room')
    const back = mapTab.getByRole('link', { name: 'Back to the Hajin guide' })
    assert.match(await back.getAttribute('href'), /\/dmz\/hajin\?pin=the-citadel-secondary-control-room#map$/)
    await back.click()
    await mapTab.waitForURL(/\/dmz\/hajin\?pin=the-citadel-secondary-control-room#map$/)
    await ready(mapTab)
    await credits(mapTab)
    await mapTab.goto(base + path)
    await ready(mapTab)
    await verifyBuildings(mapTab)
    await desktop.close()
    console.log('Desktop: separate tab, dock and map fill, state, search, Back, Banks, Fire stations, Clinics, preserved vault links, and source credits passed.')

    for (const viewport of [{ width: 320, height: 740 }, { width: 390, height: 844 }, { width: 844, height: 390 }]) {
      const mobile = await browser.newContext({
        ...devices['iPhone 13'],
        defaultBrowserType: 'chromium',
        viewport,
        reducedMotion: 'reduce',
      })
      watch(mobile)
      const page = await mobile.newPage()
      await page.goto(base + '/dmz/hajin#map')
      await ready(page)
      const [tab] = await Promise.all([page.waitForEvent('popup'), openMap(page).tap()])
      await ready(tab)
      await workspacePanel(tab).waitFor({ state: 'hidden' })
      await mapGeometry(tab, false)
      await filters(tab).tap()
      const panel = workspacePanel(tab)
      await panel.getByRole('heading', { name: 'Map filters' }).waitFor()
      assert.ok(await panel.evaluate(el => el.scrollWidth <= el.clientWidth + 1), 'Map drawer fits without sideways scrolling')
      assert.equal(await panel.locator('.tl-rows').getByText(/^(reported|confirmed|official|verified)$/i).count(), 0)
      const drawer = await panel.boundingBox()
      assert.ok(drawer.x > 0 && drawer.width > 240, JSON.stringify(drawer))
      await mapGeometry(tab, false)
      const bankChip = panel.locator('[data-find="banks"]')
      assert.match(await bankChip.innerText(), /Banks\s*6/)
      await bankChip.tap()
      await tab.locator('[data-pin="bank-wolves-stadium-north"]').waitFor({ state: 'attached' })
      await panel.waitFor({ state: 'hidden' })
      await filters(tab).tap()
      await bankChip.tap()
      await search(tab).fill('security station')
      await search(tab).press('Enter')
      const card = tab.getByRole('region', { name: 'Selected site' })
      await card.getByRole('heading', { name: /secondary control room/i }).waitFor()
      assert.ok(await card.evaluate(el => el.classList.contains('tc--compact')))
      await card.getByRole('button', { name: 'More', exact: true }).tap()
      await closePanel(tab).waitFor()
      await closePanel(tab).tap()
      await panel.waitFor({ state: 'hidden' })
      await mapGeometry(tab, false)
      await tab.reload()
      await ready(tab)
      await card.getByRole('heading', { name: /secondary control room/i }).waitFor()
      await mobile.close()
      console.log(`Mobile ${viewport.width}×${viewport.height}: new tab, full canvas, drawer, pin preview, and direct reload passed.`)
    }
    assert.deepEqual(errors, [])
    console.log('No browser page errors.')
  } finally {
    await browser.close()
  }
}

run().catch(error => { console.error(error); process.exitCode = 1 })
