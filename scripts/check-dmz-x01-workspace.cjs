// Against a production build, e.g. node scripts/check-dmz-x01-workspace.cjs http://localhost:3000
const assert = require('node:assert/strict')
const { chromium, devices } = require(process.env.PLAYWRIGHT_MODULE || 'playwright')
const base = process.argv[2] || 'http://localhost:3000'
const shots = process.env.DMZ_SHOTS

async function check(browser, width, height) {
  const touch = width < 900
  const ctx = await browser.newContext({
    ...(touch ? devices['iPhone 13'] : {}), viewport: { width, height }, screen: { width, height },
    deviceScaleFactor: 1, reducedMotion: 'reduce',
  })
  const page = await ctx.newPage()
  page.setDefaultTimeout(12000)
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  const el = s => page.locator(s)
  const button = name => page.getByRole('button', { name, exact: true })
  const hit = l => touch ? l.tap() : l.click()
  const visit = async path => {
    const r = await page.goto(base + path, { timeout: 60000 })
    assert.equal(r.status(), 200, path)
  }
  const shot = async name => {
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(350)
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, name)
    if (shots) await page.screenshot({ path: shots + '/' + width + '-' + name + '.png' })
  }
  const floor = f => el('.canvas img[src$="/' + f + '.svg"]').evaluate(img => img.decode())
  const layer = id => page.waitForURL(u => u.searchParams.get('layers') === id)
  // A small viewport can combine two caches into one numbered chooser.
  const cacheCount = () => el('.x-pin').evaluateAll(pins => pins.reduce((sum, pin) =>
    sum + (pin.matches('.ammo') ? 1 : Number(pin.title.match(/^(\d+) nearby locations/)?.[1] || 0)), 0))
  const active = name => el('.x-pin.active').filter({ hasText: name }).waitFor()
  const unobstructed = () => page.waitForFunction(() => ['.x-symbol', '.x-label'].every(sel => {
    const node = document.querySelector('.x-pin.active ' + sel)
    if (!node) return false
    const r = node.getBoundingClientRect()
    return node.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))
  }))
  const filters = page.getByRole('button', { name: /^Map filters(?: · .+)?$/ })
  const search = page.getByRole('searchbox', { name: 'Search both X01 floors' })
  try {
    await visit('/dmz/x01?floor=warehouse#areas')
    await floor('warehouse')
    await hit(button('Expand map'))
    await hit(filters)
    await shot('filters')
    await page.keyboard.press('Escape')
    await el('#x-layer-title').waitFor({ state: 'hidden' })
    await hit(button('Close expanded map'))
    await hit(button('Expand map'))
    await page.keyboard.press('Escape')
    await el('#dmz-main-menu[open] .sm').waitFor()
    assert.equal(await el('#x01-full[open]').count(), 1)
    await page.keyboard.press('Escape')
    await el('#dmz-main-menu[open]').waitFor({ state: 'hidden' })
    await hit(button('Close expanded map'))
    await button('Expand map').waitFor()
    assert.equal(await el('.dmz-rail.is-open, dialog[open]').count(), 0)
    await hit(el('.quick button').filter({ hasText: 'Ammo' }))
    await layer('ammo')
    assert.equal(await cacheCount(), 4)
    await hit(el('.floors a').last())
    await floor('vault')
    assert.equal(await cacheCount(), 6)
    await shot('caches')
    await visit('/dmz/x01?floor=lower#areas')
    await floor('vault')
    await el('.x-pin.ammo').first().waitFor()
    await hit(filters)
    await hit(button('Hide all'))
    await hit(button('Show lower floor'))
    await layer('none')
    await el('.empty').waitFor()
    assert.equal(await el('.x-pin').count(), 0)
    await hit(filters)
    await hit(button('Only bosses'))
    await hit(page.getByRole('checkbox', { name: 'Loot', exact: true }))
    await hit(button('Show lower floor'))
    await page.waitForURL(u => ['encounter,loot', 'loot,encounter'].includes(u.searchParams.get('layers')))
    await page.reload()
    await floor('vault')
    assert.match(await filters.innerText(), /Filters\s*2/)
    assert.equal(await filters.getAttribute('aria-label'), 'Map filters · 2 filters')
    await hit(filters)
    await hit(button('Show all'))
    await hit(button('Show lower floor'))
    const group = el('.x-pin.group[title*="field printer"]')
    await hit(group.locator('.x-symbol'))
    await hit(el('.x-neighbours button').filter({ hasText: 'field printer' }))
    await active('field printer')
    await search.fill('Medical Wing')
    await hit(el('.matches a').first())
    await active('Medical Wing')
    await hit(el('.floors a').first())
    await hit(filters)
    await hit(button('Only reported starts'))
    await hit(button('Lower'))
    await hit(button('Show lower floor'))
    await layer('spawn')
    await floor('vault')
    const starts = () => el('.x-pin[data-layer="spawn"]').evaluateAll(pins => pins.reduce((n, pin) => n + Number(pin.dataset.count), 0))
    assert.equal(await starts(), 7)
    await hit(el('.floors a').first())
    await floor('warehouse')
    assert.equal(await starts(), 9)
    await hit(el('.floors a').last())
    await floor('vault')
    await hit(el('.floor-item').filter({ hasText: 'Supply Depot start' }))
    await active('Supply Depot start')
    await hit(el('.next-stop'))
    await active('Supply Depot encoder')
    if (width === 844) {
      await hit(filters)
      await hit(button('Only stairs'))
      await hit(button('Show lower floor'))
      await layer('stairs')
      const stairs = el('.x-pin.group[title*="Stairs"]').first()
      if (await stairs.count()) {
        await hit(stairs.locator('.x-symbol'))
        await hit(el('.x-neighbours button').first())
      } else await hit(el('.x-pin.stairs').first())
      await floor('warehouse')
    }
    await search.fill('Archive Closet')
    await hit(el('.matches a').first())
    await active('Archive Closet')
    assert.match(await el('.waypoint').innerText(), /Approximate approach[\s\S]+no-entry sign/)
    await shot('archive')
    await unobstructed()
    if (width === 320) {
      await hit(button('Expand map'))
      await hit(button('Close expanded map'))
      await unobstructed()
      await hit(filters)
      await hit(button('Cancel filters'))
    }
    await search.fill('Generator power supply')
    await hit(el('.matches a').first())
    await floor('warehouse')
    await search.fill('Generator local console')
    await hit(el('.matches a').first())
    await floor('vault')
    await search.fill('Room 106')
    await hit(el('.matches a').first())
    await floor('vault-wing')
    await hit(el('.vault-nav a').filter({ hasText: '406' }))
    await active('406')
    await unobstructed()
    await hit(filters)
    await hit(button('Overview'))
    await hit(button('Show lower floor'))
    await layer('auto')
    await hit(button('Expand map'))
    await floor('vault')
    await shot('expanded')
    await hit(button('Close expanded map'))
    console.log(width, 'filters, layered links, clusters, floors, short-screen selection, expand, close and Escape passed')

    await visit('/dmz')
    // The SSR search box is visible before its input handler is attached.
    await page.waitForFunction(() => document.querySelector('#__nuxt')?.__vue_app__)
    const field = page.getByRole('searchbox', { name: /Search the DMZ field guide/ })
    for (const [q, id, source] of [
      ['PCB', 'item-printed-circuit-board', 'codcentral.net'],
      ['Binding Catalyst', 'item-binding-catalyst', 'codcentral.net'],
      ['Executive Access', 'key-x01-executive-room', 'codcentral.net'],
      ['Counting Room Vault key', 'key-counting-room-vault-key', 'missionkey.io'],
    ]) {
      await field.fill(q)
      await field.blur()
      await hit(el('.fg-result').first())
      const row = el('#' + id)
      await hit(row.locator('.item-art'))
      const dialog = row.locator('dialog[open]')
      assert.ok((await dialog.locator('a').getAttribute('href')).startsWith('https://' + source + '/'))
      await dialog.locator('.large').evaluate(async e => {
        const image = new Image()
        image.src = getComputedStyle(e).backgroundImage.split('"')[1]
        await image.decode()
        if (image.naturalWidth !== image.naturalHeight) throw Error('Bad sprite dimensions')
      })
      await shot(id)
      await hit(button('Close illustration'))
      await hit(button('Close details'))
      await el('dialog.fg-detail').waitFor({ state: 'detached' })
    }
    await field.fill('Super User Data Access')
    await hit(el('.fg-result').first())
    const fallback = el('#key-x01-super-user-data-access-keycard')
    await fallback.waitFor()
    assert.equal(await fallback.locator('.item-art').count(), 0)
    await visit('/dmz/hajin#map')
    await el('.tm-canvas .tm-marker').first().waitFor()
    await page.evaluate(() => document.fonts.ready)
    await el('.tm-quick').first().evaluate(row => scrollBy(0, row.getBoundingClientRect().top - 206))
    const fonts = await el('.tm-q').evaluateAll(buttons => buttons.map(b => ({
      font: getComputedStyle(b).fontFamily, y: b.getBoundingClientRect().y,
    })))
    const guideFont = await el('.fg-nav').evaluate(nav => getComputedStyle(nav).fontFamily)
    assert.match(guideFont, /Inter Variable/)
    assert.equal(await el('.tm-quick .overview').count(), 1)
    assert.ok(fonts.length >= 7 && fonts.every(b => b.font === guideFont))
    if (!touch && width >= 1380) assert.equal(new Set(fonts.map(f => f.y)).size, 1)
    await shot('toolbar')
    assert.deepEqual(errors, [])
    console.log(width, 'illustrations, source links, fallback and Hajin type passed')
  } catch (error) {
    if (shots) await page.screenshot({ path: shots + '/' + width + '-failure.png' })
    throw error
  } finally { await ctx.close() }
}

;(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_BIN })
  try {
    const runs = await Promise.allSettled([[1362, 723], [320, 620], [390, 844], [844, 390]].map(size => check(browser, ...size)))
    for (const run of runs) if (run.status === 'rejected') { console.error(run.reason); process.exitCode = 1 }
  } finally { await browser.close() }
})().catch(error => { console.error(error); process.exitCode = 1 })
