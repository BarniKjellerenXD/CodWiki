// Run on the built site. See check-dmz-map-workspace.cjs for browser setup.
// These interaction checks supplement the paired screenshot review.
const assert = require('node:assert/strict')
const { chromium, devices } = require(process.env.PLAYWRIGHT_MODULE || 'playwright')
const base = process.argv[2] || 'http://127.0.0.1:3000'

async function check(browser, mobile) {
  const profile = mobile ? 'phone' : 'desktop'
  const ctx = await browser.newContext({
    ...(mobile ? devices['iPhone 13'] : { viewport: { width: 1440, height: 900 } }),
    reducedMotion: 'reduce',
    deviceScaleFactor: 1,
  })
  const p = await ctx.newPage()
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  const hit = (el) => (mobile ? el.tap() : el.click())
  const visit = async (path) => {
    const response = await p.goto(base + path, { timeout: 60000 })
    assert.equal(response.status(), 200, path)
  }
  const shot = async (id) => {
    if (process.env.DMZ_SHOTS) await p.screenshot({ path: process.env.DMZ_SHOTS + '/' + profile + '-' + id + '.png' })
  }
  const floor = async (name) => {
    await p.waitForFunction((name) => {
      const img = document.querySelector('.canvas img.leaflet-image-layer')
      return img?.naturalWidth && img.src.endsWith('/' + name + '.svg')
    }, name)
  }
  try {
    await visit('/dmz/stash')
    const field = p.getByRole('searchbox', { name: /Search keys/ })
    const result = p.locator('.lookup-result').first()
    for (const [query, wanted] of [
      ['Counting Room Vault key', /Counting Room/],
      ['Nenshin IT', /Netshin IT/],
      ['Rail Depot Storage', /Train Depot/],
      ['fire stat', /Fire Station/],
      ['Heavenly Luck', /Counting Room/],
      ['Executive Room keycard', /Executive Room/],
      ['maintenance keycard', /Maintenance Room/],
      ['PCB', /Printed Circuit/],
      ['Rigid Syn', /Rigid Synthetics/],
    ]) {
      await field.fill(query)
      await field.blur()
      await result.locator('h3').filter({ hasText: wanted }).waitFor()
      assert.match(await result.innerText(), /Get it/)
      assert.equal(await result.locator('details[open]').count(), 0)
      const link = result.locator('.lr-map')
      await link.waitFor()
      // Confirm that the actual first link is on screen and above overlays.
      assert.ok(
        await link.evaluate((el) => {
          const b = el.getBoundingClientRect()
          return (
            b.top >= 0 &&
            b.bottom <= innerHeight &&
            el.contains(document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2))
          )
        }),
        query,
      )
    }
    await hit(result.locator('.lr-map'))
    await p.waitForURL((u) => u.pathname.startsWith('/dmz/hajin') && !!u.searchParams.get('pin'))
    await p.locator('.tm-canvas .is-on').first().waitFor()
    console.log(profile, 'first-screen lookup and material area link passed')
    for (const suffix of ['d3', 'c4', 'b5', 'f4', 'd5', 'e7', 'f7', 'b7', 'h5']) {
      await visit('/dmz/hajin/map?layer=clinic')
      const marker = p.locator('[data-pin="clinic-' + suffix + '"] .tm-glyph')
      await marker.waitFor()
      const hide = p.locator('.tm-workspace-hide')
      if (mobile && (await hide.isVisible())) await hit(hide)
      await hit(marker)
      await p.waitForURL((u) => u.searchParams.get('pin') === 'clinic-' + suffix)
      await p
        .getByRole('region', { name: 'Selected place' })
        .getByRole('heading', { name: /clinic/i })
        .waitFor()
    }
    console.log(profile, 'all nine clinic symbols open their original pin IDs')
    await visit('/dmz/hajin/map?pin=story-start-shopping-hacks')
    await p
      .getByRole('region', { name: 'Selected site' })
      .getByRole('heading', { name: /Shopping Hacks/i })
      .waitFor()
    await shot('story')
    await visit('/dmz/hajin/map')
    await p.locator('[data-pin="the-grid"]').waitFor()
    assert.equal(await p.locator('.tm-rating').count(), 0)
    await hit(p.getByRole('button', { name: 'Threat', exact: true }))
    await p.locator('.tm-rating-key').waitFor()
    const scale = p.locator('.tm-rating-key button')
    await hit(scale)
    assert.equal(await scale.getAttribute('aria-expanded'), 'false')
    await hit(scale)
    const plus = p.getByRole('button', { name: 'Zoom in', exact: true })
    for (let i = 0; i < 4; i++) await hit(plus)
    await p.locator('.tm-rating.is-part').first().waitFor({ state: 'attached' })
    await shot('local-ratings')
    await hit(p.getByRole('button', { name: 'Map', exact: true }))
    await p.locator('.tm-rating-key').waitFor({ state: 'hidden' })
    console.log(profile, 'Story square and optional local AI ratings passed')
    await visit('/dmz/x01?area=power-generators&floor=vault#areas')
    await floor('vault')
    await hit(p.getByRole('link', { name: /Upper · Warehouse/ }))
    await floor('warehouse')
    const canvas = p.locator('.canvas.leaflet-container')
    const art = canvas.locator('img.leaflet-image-layer')
    const original = await art.boundingBox()
    for (let i = 0; i < 3; i++) await hit(canvas.getByRole('button', { name: 'Zoom in' }))
    assert.ok((await art.boundingBox()).width > original.width * 2)
    const box = await canvas.boundingBox()
    const x = Math.round(box.x + box.width * 0.6),
      y = Math.round(box.y + box.height * 0.6)
    const previous = await art.boundingBox()
    const panned = () =>
      p.waitForFunction(
        (left) =>
          Math.abs(document.querySelector('.canvas img.leaflet-image-layer').getBoundingClientRect().left - left) > 30,
        previous.x,
      )
    if (mobile) {
      const session = await ctx.newCDPSession(p)
      const touch = (type, points) => session.send('Input.dispatchTouchEvent', { type, touchPoints: points })
      await touch('touchStart', [{ x, y }])
      for (let i = 1; i <= 8; i++) await touch('touchMove', [{ x: x - i * 10, y }])
      await touch('touchEnd', [])
      await panned()
      await p.waitForTimeout(300)
      const width = (await art.boundingBox()).width
      const fingers = (spread) => [
        { x: x - spread, y, id: 0 },
        { x: x + spread, y, id: 1 },
      ]
      await touch('touchStart', fingers(28))
      for (let spread = 32; spread <= 70; spread += 4) {
        await touch('touchMove', fingers(spread))
        await p.waitForTimeout(30)
      }
      await touch('touchEnd', [])
      await p.waitForFunction(
        (w) => document.querySelector('.canvas img.leaflet-image-layer').getBoundingClientRect().width > w * 1.5,
        width,
      )
      console.log(profile, 'two-contact pinch enlarged the floor')
      await session.detach()
    } else {
      await p.mouse.move(x, y)
      await p.mouse.down()
      await p.mouse.move(x - 80, y, { steps: 8 })
      await p.mouse.up()
      await panned()
    }
    await hit(p.getByRole('button', { name: 'Fit floor' }))
    assert.ok(Math.abs((await art.boundingBox()).width - original.width) < 2)
    for (const [query, name, expected] of [
      ['executive room keycard', 'Executive Room', 'warehouse'],
      ['maintenance keycard', 'Maintenance Room', 'vault'],
      ['Engineering Access', 'Small Test Chamber', 'vault'],
      ['audit keycard', 'Audit Room', 'warehouse'],
      ['superintendent keycard', 'Superintendent', 'warehouse'],
      ['Chol Min', 'Chol-Min', 'warehouse'],
    ]) {
      await p.getByRole('searchbox', { name: 'Search both X01 floors' }).fill(query)
      const link = p.locator('.matches a').first()
      assert.ok((await link.innerText()).includes(name), query + ' → ' + (await link.innerText()))
      await hit(link)
      await floor(expected)
      await canvas.locator('.door.active').filter({ hasText: name }).waitFor()
      await shot(query.split(' ')[0].toLowerCase())
    }
    await hit(p.getByRole('link', { name: /Track this key/ }))
    await p.locator('#key-x01-chol-mins-stash-room').waitFor()
    await hit(p.locator('#key-x01-chol-mins-stash-room .lr-map'))
    await floor('warehouse')
    await canvas.locator('.door.active').waitFor()
    await hit(p.getByRole('button', { name: 'Fit floor' }))
    for (let i = 0; i < 4 && !(await canvas.locator('.stairs').count()); i++)
      await hit(canvas.getByRole('button', { name: 'Zoom in' }))
    const stair = canvas.locator('.stairs').nth(2)
    await hit(stair)
    await floor('vault')
    await hit(canvas.locator('.stairs').nth(2))
    await floor('warehouse')
    assert.deepEqual(errors, [])
    console.log(profile, 'pan, zoom, Fit, six approaches, Stash round trip and paired stairs passed')
  } finally {
    await ctx.close()
  }
}
;(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_BIN })
  try {
    for (const result of await Promise.allSettled([check(b, false), check(b, true)])) {
      if (result.status === 'rejected') {
        console.error(result.reason)
        process.exitCode = 1
      }
    }
  } finally {
    await b.close()
  }
})()
