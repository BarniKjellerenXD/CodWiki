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
    await visit('/dmz/stash')
    await field.fill('Structural Alloy')
    await field.blur()
    await result.locator('h3', { hasText: 'Structural Alloy' }).waitFor()
    await shot('structural')
    await hit(result.locator('.lr-map'))
    await p.waitForURL((u) => u.searchParams.get('pin') === 'bubun-yard')
    await p.locator('[data-pin="bubun-yard"]').first().waitFor()
    await shot('yard')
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
    console.log(profile, 'pan, zoom, Fit, six approaches, Stash round trip and paired stairs passed')
    const waypoint = p.locator('.waypoint')
    const activePoint = async (expected, title) => {
      await floor(expected)
      await canvas.locator('.x-pin.active', { hasText: title }).waitFor()
      await waypoint.filter({ hasText: title }).waitFor()
      // Inspect actual hit targets. A nearby area dot or a label must not cover the selected marker.
      await p.waitForFunction(() => {
        const el = document.querySelector('.x-pin.active .x-symbol')
        if (!el) return false
        const b = el.getBoundingClientRect()
        const label = el.querySelector('.x-label')
        const r = label?.getBoundingClientRect()
        return el.contains(document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2))
          && label && getComputedStyle(label).visibility === 'visible'
          && label.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))
      })
    }
    await visit('/dmz/x01?floor=vault#areas')
    await floor('vault')
    await hit(canvas.locator('.area[title="Medical Wing"]'))
    await p.waitForURL((u) => u.searchParams.get('area') === 'medical-wing')
    const shaft = canvas.locator('.door[title^="Medical Wing shaft"]')
    for (let i = 0; i < 4 && !(await shaft.count()); i++) {
      await hit(canvas.getByRole('button', { name: 'Zoom in' }))
    }
    await hit(shaft.locator('.x-symbol'))
    await activePoint('vault', 'Medical Wing shaft')
    for (const [query, title, layer, id] of [
      ['Supply Depot encoder', 'Supply Depot encoder', 'vault', 'supply-encoder'],
      ['Data Center encoder', 'Data Center encoder', 'vault', 'data-encoder'],
      ['Medical Wing shaft', 'Medical Wing shaft', 'vault', 'medical-shaft'],
      ['Cargo Bay shaft', 'Cargo Bay shaft', 'warehouse', 'cargo-shaft'],
      ['Super User Data Access', 'Flooded barracks', 'vault', 'flooded-barracks'],
      ...[106, 301, 406].map(n => ['Room ' + n, 'Deep Vault gate', 'vault', 'vault-' + n]),
    ]) {
      await visit('/dmz/stash')
      await field.fill(query)
      await field.blur()
      await hit(result.locator('.lr-map'))
      await activePoint(layer, title)
      if (id.startsWith('vault-')) assert.match(await waypoint.innerText(), new RegExp('Room ' + id.slice(-3)))
      if (id === 'flooded-barracks') assert.match(await waypoint.innerText(), /pickup position is unconfirmed/)
      await shot(id)
      if (id === 'cargo-shaft' || id === 'data-encoder') {
        await hit(p.locator('.readout a[href*="#key-"]').first())
        await hit(p.locator('.lookup-result.is-target .lr-map'))
        await activePoint(layer, title)
      }
      if (id === 'supply-encoder') {
        await hit(canvas.locator('.objective[title^="Flooded barracks"] .x-symbol'))
        await activePoint('vault', 'Flooded barracks')
      }
    }
    for (const [order, title, layer, id] of [
      ['explorer', 'Hidden stash', 'vault', 'assembly-stash'],
      ['video-footage', 'Surveillance room', 'warehouse', 'admin-footage'],
      ['crafting-material', 'X01 field printer', 'vault', 'field-printer'],
    ]) {
      await visit('/dmz/orders#order-x01-' + order)
      await hit(p.locator('#order-x01-' + order + ' .ord-named-link', { hasText: title }))
      await activePoint(layer, title)
      await shot(id)
    }
    await hit(p.getByRole('link', { name: /X01 recipes/ }))
    await hit(p.getByRole('link', { name: /Find the X01 field printer/ }))
    await activePoint('vault', 'X01 field printer')
    await visit('/dmz/stash#key-x01-executive-room')
    await hit(p.locator('#key-x01-executive-room').getByRole('link', { name: /Make at Supply Depot/ }))
    await activePoint('vault', 'Supply Depot encoder')
    await hit(p.getByRole('link', { name: /Find Executive Room/ }))
    await activePoint('warehouse', 'Executive Room')
    assert.deepEqual(errors, [])
    console.log(profile, 'encoder, shaft, shared gate, flooded approach, Order and Printer handoffs passed')
  } finally {
    await ctx.close()
  }
}
async function shortPhone(browser) {
  const ctx = await browser.newContext({ ...devices['iPhone 13'], viewport: { width: 320, height: 620 }, screen: { width: 320, height: 620 }, deviceScaleFactor: 1 })
  try {
    const page = await ctx.newPage()
    await page.goto(base + '/dmz/x01#areas')
    for (const [query, title] of [
      ['Superintendent', 'Superintendent'], ['Supply Depot encoder', 'Supply Depot encoder'],
      ['Flooded barracks', 'Flooded barracks'], ['Room 406', 'Deep Vault gate'],
    ]) {
      await page.getByRole('searchbox', { name: 'Search both X01 floors' }).fill(query)
      const match = page.locator('.matches a').first()
      const url = new URL(await match.getAttribute('href'), base)
      await match.tap()
      await page.waitForURL(url.href)
      await page.locator('.x-pin.active .x-label', { hasText: title }).waitFor()
      const layer = query === 'Superintendent' ? 'warehouse' : 'vault'
      await page.locator('.canvas img.leaflet-image-layer[src$="/' + layer + '.svg"]').evaluate(async img => {
        await Promise.all([img.decode(), document.fonts.ready])
        // Leaflet fades a newly attached floor into view.
        await new Promise(resolve => setTimeout(resolve, 350))
      })
      await page.waitForFunction(() => {
        const el = document.querySelector('.x-pin.active .x-symbol')
        const label = el?.querySelector('.x-label')
        return el && label && [el, label].every(node => {
          const b = node.getBoundingClientRect()
          return node.contains(document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2))
        })
      })
      const detached = await page.locator('.canvas').evaluate(root => {
        const frame = root.getBoundingClientRect()
        return [...root.querySelectorAll('.x-label')].filter(label => {
          if (getComputedStyle(label).visibility !== 'visible') return false
          const s = label.parentElement.getBoundingClientRect(), r = label.getBoundingClientRect()
          const x = s.left + s.width / 2, y = s.top + s.height / 2
          return x < frame.left || x > frame.right || y < frame.top || y > frame.bottom
            || r.left > s.right + 7 || r.right < s.left - 7 || r.top > s.bottom + 7 || r.bottom < s.top - 7
        }).map(label => label.textContent)
      })
      assert.deepEqual(detached, [], query + ' has detached labels: ' + detached.join(', '))
      if (process.env.DMZ_SHOTS) await page.screenshot({ path: process.env.DMZ_SHOTS + '/short-' + query.split(' ')[0] + '.png' })
    }
    console.log('320×620 selected marker and label taps clear the dock')
  } finally {
    await ctx.close()
  }
}
;(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_BIN })
  try {
    for (const result of await Promise.allSettled([check(b, false), check(b, true), shortPhone(b)])) {
      if (result.status === 'rejected') {
        console.error(result.reason)
        process.exitCode = 1
      }
    }
  } finally {
    await b.close()
  }
})()
