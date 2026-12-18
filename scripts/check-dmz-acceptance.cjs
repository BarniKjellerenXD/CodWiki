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
  // Compare the live Leaflet anchor with the drawing's registered pixel frame.
  // The symbol can sit above the anchor so the roof stays visible.
  const drawingAligned = async (pin, x, y, frame) => {
    await p.waitForFunction(({ pin, x, y, frame: [west, north, width, height] }) => {
      const img = document.querySelector('.tm-close-up')
      const marker = document.querySelector('[data-pin="' + pin + '"]')
      if (!img?.naturalWidth || !marker) return false
      const a = img.getBoundingClientRect(), b = marker.getBoundingClientRect()
      return Math.abs(a.left + a.width * (x - west) / width - b.left - b.width / 2) < 2
        && Math.abs(a.top + a.height * (y - north) / height - b.top - b.height / 2) < 2
    }, { pin, x, y, frame })
  }
  const floor = async (name) => {
    await p.waitForFunction((name) => {
      const img = document.querySelector('.canvas img.leaflet-image-layer')
      return img?.naturalWidth && img.src.endsWith('/' + name + '.svg')
    }, name)
  }
  try {
    await visit('/dmz')
    const field = p.getByRole('searchbox', { name: /Search the DMZ field guide|Search keys|Search items/ })
    const result = p.locator('.lookup-result').first()
    const openFirst = async query => {
      if (await p.locator('dialog.fg-detail[open]').count()) {
        await hit(p.getByRole('button', { name: 'Close details' }))
        await p.locator('dialog.fg-detail').waitFor({ state: 'detached' })
      }
      await field.fill(query)
      await field.blur()
      await hit(p.locator('.fg-result').first())
    }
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
      await openFirst(query)
      await result.locator('h3').filter({ hasText: wanted }).waitFor()
      assert.match(await result.innerText(), /Get it/i)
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
    await visit('/dmz/items')
    await openFirst('Structural Alloy')
    await result.locator('h3', { hasText: 'Structural Alloy' }).waitFor()
    await shot('structural')
    await hit(result.locator('.lr-map'))
    await p.waitForURL((u) => u.searchParams.get('pin') === 'bubun-yard')
    await p.locator('[data-pin="bubun-yard"]').first().waitFor()
    await shot('yard')
    await visit('/dmz/items')
    await openFirst('Nenshin Comms Module')
    await result.locator('h3', { hasText: 'Comms Module' }).waitFor()
    await shot('netshin-item')
    await hit(result.locator('.lr-map'))
    await p.waitForURL((u) => u.searchParams.get('pin') === 'area-nenshin-tech-complex')
    const selectedLabel = p.locator('[data-pin="area-nenshin-tech-complex"] .tm-label')
    await selectedLabel.waitFor()
    assert.ok(await selectedLabel.evaluate(el => {
      const r = el.getBoundingClientRect()
      return r.top >= 0 && r.bottom < innerHeight && getComputedStyle(el).visibility === 'visible'
    }))
    await p.waitForFunction(() => document.querySelector('.tm-netshin-close-up')?.naturalWidth > 0)
    await drawingAligned('area-nenshin-tech-complex', 785, 731, [748, 708, 102, 55])
    await shot('netshin-map')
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
      if (suffix === 'b5') {
        const toggle = p.locator('[data-local-map-toggle]')
        const loaded = () => p.waitForFunction(() => document.querySelector('.tm-b5-close-up')?.naturalWidth > 0)
        await loaded()
        const url = p.url()
        await hit(toggle)
        await p.locator('.tm-b5-close-up').waitFor({ state: 'hidden' })
        await shot('b5-base')
        await hit(toggle)
        await loaded()
        assert.equal(p.url(), url)
        await drawingAligned('clinic-b5', 198, 631, [146, 597, 104, 83])
        await shot('b5-detail')
      }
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
    await visit('/dmz/hajin/map?view=threat&pin=the-grid')
    const local = p.locator('[data-pin="area-nenshin-tech-complex"] .tm-rating.is-part .tm-glyph')
    await local.waitFor()
    if (mobile) {
      const areas = p.getByRole('combobox', { name: 'Local AI threat' })
      await areas.selectOption('area-minsok-art-school')
      await p.waitForURL((u) => u.searchParams.get('pin') === 'area-minsok-art-school')
      await visit('/dmz/hajin/map?view=threat&pin=the-grid')
      await areas.waitFor()
    }
    await hit(local)
    await p.waitForURL((u) => u.searchParams.get('pin') === 'area-nenshin-tech-complex')
    await p.getByRole('region', { name: 'Selected place' }).getByRole('heading', { name: /Netshin/ }).waitFor()
    await p.waitForFunction(() => document.querySelector('.tm-netshin-close-up')?.naturalWidth > 0)
    await shot('threat-place')
    const drawing = p.locator('[data-local-map-toggle]')
    await hit(drawing)
    await p.locator('.tm-netshin-close-up').waitFor({ state: 'hidden' })
    await shot('netshin-base')
    await hit(drawing)
    await p.waitForFunction(() => document.querySelector('.tm-netshin-close-up')?.naturalWidth > 0)
    await visit('/dmz/hajin/map?pin=nenshin-it-room')
    await p.waitForFunction(() => document.querySelector('.tm-netshin-close-up')?.naturalWidth > 0)
    await p.getByRole('region', { name: 'Selected site' }).getByRole('heading', { name: /Netshin IT/ }).waitFor()
    await shot('netshin-room')
    const { hajinPins } = await import('../shared/dmz-map.mjs')
    const reviewed = hajinPins.filter(pin => pin.sourceReport || pin.id === 'dbn-headquarters')
    assert.equal(reviewed.length, 8)
    for (const pin of reviewed) {
      await visit('/dmz/hajin/map?view=threat&pin=' + pin.id)
      await p.getByRole('region', { name: 'Selected place' }).getByRole('heading', { name: pin.name, exact: true }).waitFor()
      await p.waitForFunction(id => {
        const el = document.querySelector('[data-pin="' + id + '"] .tm-rating.is-on .tm-glyph')
        if (!el) return false
        const r = el.getBoundingClientRect()
        return el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))
      }, pin.id)
      if (pin.id === 'dbn-headquarters') await drawingAligned(pin.id, 819, 735, [748, 708, 102, 55])
      if (pin.id !== 'area-nenshin-tech-complex') await shot(pin.id)
      if (pin.sourceReport) {
        await visit('/dmz/hajin/map?pin=' + pin.sourceReport)
        await p.getByRole('region', { name: 'Selected site' }).waitFor()
        assert.equal(new URL(p.url()).searchParams.get('pin'), pin.sourceReport)
      }
    }
    console.log(profile, 'Story square, eight AI rating targets and seven legacy landmark links passed')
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
      ['Chol Min stash', 'Chol-Min', 'warehouse'],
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
    // Use the same isolated stair on both registered plans. Nearby facilities
    // and stairs now share a chooser when their touch targets would overlap.
    await visit('/dmz/x01?floor=warehouse&layers=stairs#areas')
    await hit(canvas.locator('.stairs').nth(2))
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
    await hit(canvas.locator('.area[title="Medical Wing"] .x-label'))
    await p.waitForURL((u) => u.searchParams.get('area') === 'medical-wing')
    const shaft = canvas.locator('.door[title^="Medical Wing shaft"]')
    for (let i = 0; i < 4 && !(await shaft.count()) && !(await canvas.locator('.area.active[title*="Medical Wing shaft"]').count()); i++) {
      await hit(canvas.getByRole('button', { name: 'Zoom in' }))
    }
    if (await shaft.count()) await hit(shaft.locator('.x-symbol'))
    else {
      await hit(canvas.locator('.area.active .x-symbol'))
      const nearby = p.getByRole('dialog', { name: 'Nearby locations' })
      await hit(nearby.getByRole('button', { name: /Medical Wing shaft/i }))
      await nearby.waitFor({ state: 'hidden' })
    }
    await activePoint('vault', 'Medical Wing shaft')
    for (const [query, title, layer, id] of [
      ['Supply Depot encoder', 'Supply Depot encoder', 'vault', 'supply-encoder'],
      ['Data Center encoder', 'Data Center encoder', 'vault', 'data-encoder'],
      ['Medical Wing shaft', 'Medical Wing shaft', 'vault', 'medical-shaft'],
      ['Cargo Bay shaft', 'Cargo Bay shaft', 'warehouse', 'cargo-shaft'],
      ['Super User Data Access', 'Flooded barracks', 'vault', 'flooded-barracks'],
      ...[106, 301, 406].map(n => ['Room ' + n, 'Room ' + n, 'vault-wing', 'vault-' + n]),
      ['Vault DRC locker', 'DRC locker', 'vault-wing', 'vault-core'],
    ]) {
      await visit('/dmz/stash')
      await openFirst(query)
      await hit(result.locator('.lr-map'))
      await activePoint(layer, title)
      if (id.startsWith('vault-')) {
        assert.equal(await canvas.locator('.x-pin').count(), 1, 'Only one level should be visible')
        assert.match(await waypoint.innerText(), /Level [134]|Core Room/)
      }
      if (id === 'flooded-barracks') assert.match(await waypoint.innerText(), /G3 · Approach only[\s\S]*footlocker/)
      await shot(id)
      if (id === 'cargo-shaft' || id === 'data-encoder') {
        await hit(p.locator('.readout a[href*="#key-"]').first())
        await hit(p.locator('.fg-detail[open] .lookup-result .lr-map'))
        await activePoint(layer, title)
      }
      if (id === 'supply-encoder') {
        await hit(canvas.locator('.objective[title^="Flooded barracks"] .x-symbol'))
        await activePoint('vault', 'Flooded barracks')
      }
    }
    await hit(p.locator('.vault-nav').getByText('202', { exact: true }))
    await activePoint('vault-wing', 'Room 202')
    await shot('vault-202')
    await hit(p.locator('.vault-nav').getByText('Gate', { exact: true }))
    await activePoint('vault', 'Deep Vault gate')
    await shot('vault-gate')
    const lookup = p.getByRole('searchbox', { name: 'Search both X01 floors' })
    await lookup.fill('Room 106')
    await p.locator('.matches a').first().filter({ hasText: 'Room 106' }).waitFor()
    assert.equal(await p.locator('.matches a').filter({ hasText: '106' }).count(), 1)
    await lookup.fill('exit lift')
    await p.locator('.matches a').filter({ hasText: /lift/i }).nth(1).waitFor()
    assert.equal(await p.locator('.matches a').filter({ hasText: /lift/i }).count(), 3)
    for (const q of ['gate', 'vault entrance']) {
      await lookup.fill(q)
      await p.locator('.matches a').first().filter({ hasText: 'Deep Vault gate' }).waitFor()
    }
    await lookup.fill('')
    await hit(p.locator('.vault-nav').getByText('106', { exact: true }))
    await activePoint('vault-wing', 'Room 106')
    await p.reload()
    await activePoint('vault-wing', 'Room 106')
    await visit('/dmz/stash#key-x01-archive-closet')
    const archiveLink = p.locator('#key-x01-archive-closet .lr-map')
    await archiveLink.filter({ hasText: 'Find Archive Closet' }).waitFor()
    await hit(archiveLink)
    await floor('vault')
    await waypoint.filter({ hasText: 'Approximate approach' }).waitFor()
    assert.match(await waypoint.innerText(), /red no-entry sign/)
    await canvas.locator('.door.active[data-layer="keys"] .map-badge').waitFor()
    for (const [order, title, layer, id] of [
      ['first-win', 'Tech Lab lift', 'vault', 'tech-lift'],
      ['first-win', 'Assembly lift', 'vault', 'assembly-lift'],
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
    console.log(profile, 'encoders, shafts, gate, five stacked approaches, three lifts, Order and Printer handoffs passed')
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
      ['Flooded barracks', 'Flooded barracks'], ['Room 406', 'Room 406'],
    ]) {
      await page.getByRole('searchbox', { name: 'Search both X01 floors' }).fill(query)
      const match = page.locator('.matches a').first()
      const url = new URL(await match.getAttribute('href'), base)
      await match.tap()
      await page.waitForURL(url.href)
      await page.locator('.x-pin.active .x-label', { hasText: title }).waitFor()
      const layer = query === 'Superintendent' ? 'warehouse' : query === 'Room 406' ? 'vault-wing' : 'vault'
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
          if (x < frame.left || x > frame.right || y < frame.top || y > frame.bottom) return true
          if (r.left <= s.right + 7 && r.right >= s.left - 7 && r.top <= s.bottom + 7 && r.bottom >= s.top - 7) return false
          // A displaced title must have a visible leader from its true position that reaches this label.
          const line = label.parentElement.querySelector('.x-leader:not([hidden])')
          if (!line) return true
          const matrix = new DOMMatrix(getComputedStyle(line).transform)
          const end = new DOMPoint(line.offsetWidth, 0).matrixTransform(matrix)
          return x + end.x < r.left || x + end.x > r.right || y + end.y < r.top || y + end.y > r.bottom
        }).map(label => label.textContent)
      })
      assert.deepEqual(detached, [], query + ' has detached labels: ' + detached.join(', '))
      if (process.env.DMZ_SHOTS) await page.screenshot({ path: process.env.DMZ_SHOTS + '/short-' + query.split(' ')[0] + '.png' })
    }
    await page.goto(base + '/dmz/hajin/map?view=threat&pin=the-grid')
    await page.getByRole('combobox', { name: 'Local AI threat' }).waitFor()
    const local = page.locator('[data-pin="area-nenshin-tech-complex"] .tm-glyph')
    await page.waitForFunction(() => {
      const el = document.querySelector('[data-pin="area-nenshin-tech-complex"] .tm-glyph')
      if (!el) return false
      const b = el.getBoundingClientRect()
      return el.contains(document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2))
    })
    await local.tap()
    await page.waitForURL(u => u.searchParams.get('pin') === 'area-nenshin-tech-complex')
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
