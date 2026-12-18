// Browser acceptance against a running build. See check-dmz-map-workspace.cjs
// for Playwright setup. Set DMZ_SHOTS to save evidence at each viewport size.
const assert = require('node:assert/strict')
const { mkdir } = require('node:fs/promises')
const { join } = require('node:path')
const { chromium, devices } = require(process.env.PLAYWRIGHT_MODULE || 'playwright')
const base = process.argv[2] || 'http://127.0.0.1:3000'
const shots = process.env.DMZ_SHOTS
const stationMenu = 'dialog#dmz-main-menu[open]'
const expandedX01 = '#x01-full[open]'
const x01Filter = 'dialog[open][aria-labelledby="x-layer-title"]'
const gridLabel = '.dmz-grid-edge[data-edge]'

const hajin = {
  canvas: '.tm-canvas',
  art: 'img[src$="/mw4-hajin/tac-map.webp"]',
  // Project the official square calibration through the published artwork.
  image: [0, 0, 1166, 1080],
  grid: [668 * .40777 - 233.05, 976 * .40777 - 306.75, 276 * .40777],
  columns: 'ABCDEFGHIJ', rows: '123456789',
  controls: '.tm-hud :is(button,a), .tm-controls :is(button,a), .tm-rating-key button, .tm-only button',
}
const x01 = {
  canvas: '.canvas',
  art: 'img[src$="/warehouse.svg"], img[src$="/vault.svg"]',
  // Both Tac Maps use the same frame and grid (dmz-x01-floor-upgrade.md).
  image: [0, 0, 1200, 1100],
  grid: [2.7, 85 - 146.7, 146.7],
  columns: 'BCDEFGHI', rows: '12345678',
  controls: '.fit, .north, .grid-readout, .leaflet-control-zoom a',
}
const vault = { ...x01, art: 'img[src$="/vault-wing.svg"]', image: [175, 98, 230, 230], columns: 'BCDEFGHI', rows: '12345678' }

const button = (page, name) => page.getByRole('button', { name, exact: true })
const closeMenu = page => page.locator(stationMenu).getByLabel('Close menu', { exact: true })
const escape = page => page.keyboard.press('Escape')
const art = (page, map) => page.locator(map.canvas).locator(map.art)
const afterPaint = page => page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
const mapPosition = (page, map) => art(page, map).evaluate(async img => {
  // Leaflet's touch inertia and panel resize can still be settling between
  // the last input and the menu opening. Compare the resting view.
  function position() {
    const { x, y, width, height } = img.getBoundingClientRect()
    return [x, y, width, height].map(Math.round).join(',')
  }
  let last = position()
  let unchangedSince = performance.now()
  while (performance.now() - unchangedSince < 200) {
    await new Promise(resolve => requestAnimationFrame(resolve))
    const next = position()
    if (next !== last) unchangedSince = performance.now()
    last = next
  }
  return last
})
const stationList = root => root.locator('.sm-item').evaluateAll(items =>
  items.map(item => [item.querySelector('.sm-label').firstChild.textContent.trim(), item.getAttribute('href')]))

async function visit(page, path) {
  const response = await page.goto(base + path, { timeout: 60000 })
  assert.equal(response.status(), 200, path)
}

async function visibleGrid(page, map, description) {
  await art(page, map).evaluate(img => img.decode())
  await page.locator(gridLabel).first().waitFor()
  await afterPaint(page)
  const state = await page.evaluate(({ canvas, art, image, grid, columns, rows, controls, gridLabel }) => {
    const parent = document.querySelector(canvas)
    const labels = [...parent.parentElement.querySelectorAll(gridLabel)]
    const img = parent.querySelector(art).getBoundingClientRect()
    const view = parent.getBoundingClientRect().toJSON()
    view.top = Math.max(view.top, 0)
    view.bottom = Math.min(view.bottom, innerHeight)
    const panel = parent.closest('.tm--workspace')?.querySelector('#tm-panel')
    const panelBox = panel?.getBoundingClientRect()
    if (panelBox?.width && panelBox.height && panelBox.left < view.right && panelBox.top < view.bottom) {
      if (panelBox.left > view.left) view.right = panelBox.left
      else view.bottom = panelBox.top
    }
    const controlRects = [...document.querySelectorAll(controls)].map(el => el.getBoundingClientRect())
      .filter(r => r.width && r.height)
    const [imageX, imageY, imageW, imageH] = image
    const [gridX, gridY, cell] = grid
    const result = { x: 0, y: 0, xNear: 0, yNear: 0, errors: [], labels: [] }
    for (const label of labels) {
      const r = label.getBoundingClientRect()
      const style = getComputedStyle(label)
      if (!(r.width && r.height) || style.visibility === 'hidden') continue
      const { edge } = label.dataset
      const text = label.textContent.trim()
      const horizontal = edge === 'top' || edge === 'bottom'
      const index = (horizontal ? columns : rows).indexOf(text)
      const center = horizontal ? (r.left + r.right) / 2 : (r.top + r.bottom) / 2
      const expected = horizontal
        ? img.left + img.width * (gridX + cell * index - imageX) / imageW
        : img.top + img.height * (gridY + cell * index - imageY) / imageH
      const pitch = cell * (horizontal ? img.width / imageW : img.height / imageH)
      const fromEdge = { top: r.top - view.top, left: r.left - view.left, bottom: view.bottom - r.bottom, right: view.right - r.right }
      const wrongCell = index < 0 || center < expected - 2 || center > expected + pitch + 2
      if (wrongCell) result.errors.push([edge, text, 'outside projected registered cell', center, expected, pitch])
      if (fromEdge[edge] > 111 || Object.values(fromEdge).some(d => d < -1)) {
        result.errors.push([edge, text, 'outside edge', fromEdge])
      }
      if (style.pointerEvents !== 'none' || parseFloat(style.fontSize) < 10) {
        result.errors.push([edge, text, 'intercepts input or unreadably small', style.pointerEvents, style.fontSize])
      }
      if (controlRects.some(c => c.left < r.right && c.right > r.left && c.top < r.bottom && c.bottom > r.top)) {
        result.errors.push([edge, text, 'covers a map control'])
      }
      result[horizontal ? 'x' : 'y'] += 1
      if (fromEdge[edge] <= 24) result[horizontal ? 'xNear' : 'yNear'] += 1
      result.labels.push([edge, text, Math.round(center)])
    }
    return result
  }, { ...map, gridLabel })
  assert.deepEqual(state.errors, [], description)
  assert.ok(state.x && state.y, description + ' has readable column and row labels')
  assert.ok(state.xNear && state.yNear, description + ' places labels along edges despite control inset')
  return state.labels
}

async function dragFromGrid(page, map, touch) {
  const view = await page.locator(map.canvas).boundingBox()
  const initial = await art(page, map).boundingBox()
  // Start on a real coordinate text label. The gesture must reach Leaflet.
  const target = await page.locator(gridLabel).evaluateAll((labels, view) => {
    const vertical = el => ['left', 'right'].includes(el.dataset.edge)
    return labels.filter(vertical).map(label => {
      const r = label.getBoundingClientRect()
      return { x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2) }
    }).find(p => p.y > view.y + 30 && p.y < Math.min(view.y + view.height - 30, innerHeight - 20)
      && document.elementFromPoint(p.x, p.y)?.closest('.leaflet-container'))
  }, view)
  assert.ok(target, 'a visible edge label can pass through pointer input')
  const { x, y } = target
  const dx = x < view.x + view.width / 2 ? 90 : -90
  const dy = y < view.y + view.height / 2 ? 35 : -35
  if (touch) {
    const session = await page.context().newCDPSession(page)
    const dispatch = (type, points) => session.send('Input.dispatchTouchEvent', { type, touchPoints: points })
    try {
      await dispatch('touchStart', [{ x, y }])
      for (let i = 1; i <= 10; i++) await dispatch('touchMove', [{ x: x + dx * i / 10, y: y + dy * i / 10 }])
      await dispatch('touchEnd', [])
    } finally { await session.detach() }
  } else {
    await page.mouse.move(x, y)
    await page.mouse.down()
    await page.mouse.move(x + dx, y + dy, { steps: 10 })
    await page.mouse.up()
  }
  await page.waitForFunction(({ selectors, x, y }) => {
    const rect = document.querySelector(selectors.canvas).querySelector(selectors.art).getBoundingClientRect()
    return Math.abs(rect.x - x) + Math.abs(rect.y - y) > 20
  }, { selectors: map, x: initial.x, y: initial.y })
  await page.waitForFunction(canvas => !document.querySelector(canvas).classList.contains('leaflet-pan-anim'), map.canvas)
  await afterPaint(page)
}

async function verifyMenu(page, stations, trigger, dismiss, snapshot) {
  await afterPaint(page)
  const before = await snapshot()
  await trigger()
  const overlay = page.locator(stationMenu)
  await overlay.waitFor()
  assert.equal((await overlay.locator('#dmz-menu-title').textContent()).trim(), 'Modern Warfare 4 · DMZ stations')
  await overlay.locator('.sm-logo img[src="/icons/codwiki-192.png"]').evaluate(img => img.decode())
  assert.deepEqual(await overlay.locator('.sm-quick a').allTextContents(), ['Items', 'Loot finder', 'Traits', 'FOB upgrades'])
  const zone = new URL(page.url()).pathname.includes('/x01') ? 'x01' : 'hajin'
  assert.deepEqual(await stationList(overlay), stations.map(([name, path]) =>
    [name, path === '/dmz/stash' ? path + '?map=' + zone : path]))
  assert.equal(await overlay.locator('.sm-quick a').nth(1).getAttribute('href'), '/dmz/loot?map=' + zone)
  assert.equal(await overlay.evaluate(el => el.matches(':modal') && el.contains(document.activeElement)), true)
  await page.keyboard.press('Tab')
  assert.equal(await overlay.evaluate(el => el.contains(document.activeElement)), true)
  await dismiss()
  await overlay.waitFor({ state: 'hidden' })
  await afterPaint(page)
  assert.deepEqual(await snapshot(), before)
}

async function testViewport(browser, width, height, touch) {
  const context = await browser.newContext({
    ...(touch ? devices['iPhone 13'] : {}),
    viewport: { width, height }, deviceScaleFactor: 1, reducedMotion: 'reduce',
  })
  const errors = []
  context.on('page', page => page.on('pageerror', error => errors.push(error.message)))
  const page = await context.newPage()
  page.setDefaultTimeout(12000)
  const hit = locator => touch ? locator.tap() : locator.click()
  const shot = async (p, name) => {
    if (!shots) return
    await p.evaluate(() => document.fonts.ready)
    await p.screenshot({ path: join(shots, width + '-' + name + '.png') })
  }
  let focusPage = page
  try {
    await visit(page, '/dmz')
    await page.getByRole('heading', { name: 'DMZ Field Guide' }).waitFor()
    const { dmzStations } = await import('../shared/dmz.mjs')
    const stations = dmzStations.map(station => [station.label, station.route || null])
    assert.ok(stations.length >= 10)
    await page.locator('.fg-map-card.is-hajin').waitFor()
    await visit(page, '/dmz/hajin?pin=clinic-d5&layer=clinic#map')
    const hajinInlinePin = page.getByRole('heading', { name: /clinic/i }).last()
    await hajinInlinePin.waitFor()
    const fullMapLink = page.getByRole('link', { name: 'Open full map in a new tab' })
    await fullMapLink.focus()
    await page.keyboard.press('Control+k')
    const spotlight = page.getByRole('dialog', { name: 'Search CodWiki', exact: true })
    await spotlight.waitFor()
    await escape(page)
    await spotlight.waitFor({ state: 'hidden' })
    assert.equal(await page.locator(stationMenu).count(), 0)
    assert.equal(await fullMapLink.evaluate(el => el === document.activeElement), true)
    await verifyMenu(page, stations, async () => {
      await page.keyboard.down('Escape')
      await page.locator(stationMenu).waitFor()
      await page.keyboard.down('Escape')
      await page.keyboard.up('Escape')
    }, () => escape(page), async () => [page.url(), await hajinInlinePin.innerText()])
    assert.equal(await fullMapLink.evaluate(el => el === document.activeElement), true)
    assert.equal(await page.locator('.dmz-rail,.dmz-dock').count(), 0)
    const mapMenu = page.locator('.map-head').getByRole('button', { name: 'Open DMZ menu' })
    await verifyMenu(page, stations, () => hit(mapMenu), () => hit(closeMenu(page)), async () => page.url())
    const nav = button(page, touch ? 'DMZ navigation' : 'Maps')
    await hit(nav)
    const links = page.locator(touch ? '.fg-mobile' : '.fg-drop')
    await links.locator('a[href="/dmz/hajin"][aria-current="page"]').waitFor()
    await links.locator('a[href="/dmz/x01"]').waitFor()
    await escape(page)
    await links.waitFor({ state: 'detached' })
    assert.equal(await page.locator(stationMenu).count(), 0)
    const [tab] = await Promise.all([page.waitForEvent('popup'), hit(fullMapLink)])
    focusPage = tab
    tab.setDefaultTimeout(12000)
    assert.equal(new URL(tab.url()).pathname, '/dmz/hajin/map')
    await art(tab, hajin).evaluate(img => img.decode())
    const selectedClinic = tab.locator('[data-pin="clinic-d5"].is-on, [data-pin="clinic-d5"] .is-on')
    await selectedClinic.first().waitFor({ state: 'attached' })
    const hidePanel = button(tab, 'Hide map panel')
    if (await hidePanel.isVisible()) await hit(hidePanel)
    const zoomHajin = button(tab, 'Zoom in')
    const fitHajin = button(tab, 'Fit the whole map')
    const grid = button(tab, 'Grid squares')
    if (await grid.getAttribute('aria-pressed') === 'false') await hit(grid)
    await hit(fitHajin)
    await visibleGrid(tab, hajin, 'Hajin fit')
    await shot(tab, 'hajin-fit')
    await hit(grid)
    await tab.locator(gridLabel).first().waitFor({ state: 'hidden' })
    await hit(grid)
    await hit(zoomHajin)
    await hit(zoomHajin)
    const zoomedHajin = await visibleGrid(tab, hajin, 'Hajin zoom')
    await dragFromGrid(tab, hajin, touch)
    assert.notDeepEqual(await visibleGrid(tab, hajin, 'Hajin pan'), zoomedHajin)
    const hajinState = async () => [
      tab.url(), await mapPosition(tab, hajin),
      await tab.locator('.tm-canvas').getAttribute('data-detail'),
      await selectedClinic.count(),
      await grid.getAttribute('aria-pressed'),
    ]
    await zoomHajin.focus()
    await verifyMenu(tab, stations, () => escape(tab), async () => {
      await shot(tab, 'hajin-menu')
      await escape(tab)
    }, hajinState)
    assert.equal(await zoomHajin.evaluate(el => el === document.activeElement), true)
    assert.equal(tab.isClosed(), false)
    await shot(tab, 'hajin-pan')
    await hit(tab.locator('.tm-workspace-filters'))
    const hajinAction = tab.locator('.tm-workspace-heading').getByRole('button', { name: 'Open DMZ menu' })
    await hajinAction.waitFor()
    await verifyMenu(tab, stations, () => hit(hajinAction), () => hit(closeMenu(tab)), hajinState)
    await tab.close()

    focusPage = page
    await visit(page, '/dmz/x01?floor=warehouse&layers=keys#areas')
    await art(page, x01).evaluate(img => img.decode())
    await hit(button(page, 'Expand map'))
    await page.locator(expandedX01).waitFor()
    for (const floor of ['warehouse', 'vault']) {
      await page.locator('.canvas img[src$="/' + floor + '.svg"]').evaluate(img => img.decode())
      await hit(button(page, 'Fit floor'))
      await visibleGrid(page, x01, 'X01 ' + floor + ' fit')
      await shot(page, 'x01-' + floor + '-fit')
      await hit(page.locator('.leaflet-control-zoom-in'))
      const zoomedX01 = await visibleGrid(page, x01, 'X01 ' + floor + ' zoom')
      await dragFromGrid(page, x01, touch)
      assert.notDeepEqual(await visibleGrid(page, x01, 'X01 ' + floor + ' pan'), zoomedX01)
      await shot(page, 'x01-' + floor + '-pan')
      if (floor === 'warehouse') await hit(page.locator('.floors a').last())
    }
    const field = page.getByRole('searchbox', { name: 'Search both X01 floors' })
    await field.fill('Medical Wing')
    await hit(page.locator('.matches a').first())
    const selected = page.locator('.x-pin.active').filter({ hasText: 'Medical Wing' })
    await selected.waitFor()
    await hit(page.locator('.leaflet-control-zoom-in'))
    const filters = page.getByRole('button', { name: /^Map filters(?: · .+)?$/ })
    const x01State = async () => [
      page.url(), await mapPosition(page, x01), await selected.getAttribute('title'),
      await filters.innerText(), await page.locator(expandedX01).count(),
    ]
    await hit(filters)
    await page.locator(x01Filter).waitFor()
    await escape(page)
    await page.locator(x01Filter).waitFor({ state: 'hidden' })
    assert.equal(await page.locator(stationMenu).count(), 0)
    assert.equal(await page.locator(expandedX01).count(), 1)
    assert.equal(await filters.evaluate(el => el === document.activeElement), true)
    await verifyMenu(page, stations, () => escape(page), async () => {
      await shot(page, 'x01-menu')
      await escape(page)
    }, x01State)
    assert.equal(await filters.evaluate(el => el === document.activeElement), true)
    await hit(filters)
    const x01Action = page.locator(x01Filter).getByRole('button', { name: 'Open DMZ menu' })
    await verifyMenu(page, stations, () => hit(x01Action), () => hit(closeMenu(page)), x01State)
    assert.equal(await page.locator(x01Filter).count(), 0)
    await field.fill('Room 106')
    await hit(page.locator('.matches a').first())
    await visibleGrid(page, vault, 'X01 Deep Vault lower grid')
    await shot(page, 'x01-vault-wing')
    await hit(button(page, 'Close expanded map'))
    await page.locator(expandedX01).waitFor({ state: 'hidden' })
    assert.deepEqual(errors, [])
    console.log(width + '×' + height, touch ? 'touch and keyboard' : 'pointer and keyboard',
      'Hajin workspace and X01 floors, registered grids, pan/zoom, station overlay and retained state passed')
  } catch (error) {
    await shot(focusPage, 'failure')
    throw new Error(width + '×' + height + ' ' + focusPage.url(), { cause: error })
  } finally { await context.close() }
}

;(async () => {
  if (shots) await mkdir(shots, { recursive: true })
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_BIN })
  try {
    const runs = await Promise.allSettled([
      [1362, 820, false], [320, 620, true], [390, 844, true], [844, 390, true],
    ].map(size => testViewport(browser, ...size)))
    for (const run of runs) if (run.status === 'rejected') { console.error(run.reason); process.exitCode = 1 }
  } finally { await browser.close() }
})().catch(error => { console.error(error); process.exitCode = 1 })
