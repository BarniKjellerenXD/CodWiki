// Run against the built preview with PLAYWRIGHT_MODULE set to a Playwright install.
// Exercise real filter buttons, floor links and hit targets in isolated contexts.
const assert = require('node:assert/strict')
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright')
const base = process.argv[2] || 'http://127.0.0.1:3000'

async function check(browser, width, height) {
  const touch = width < 800
  const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce', hasTouch: touch, isMobile: touch })
  page.setDefaultTimeout(8000)
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  const el = selector => page.locator(selector)
  const press = target => touch ? target.tap() : target.click()
  const checkSymbols = async (selector, count) => {
    // Compare the inner glyphs alone. Distinguishing a category must still
    // work without its color, outer shape, label or count.
    const paths = await el(selector + ' .map-badge path:last-child').evaluateAll(nodes => nodes.map(n => n.getAttribute('d')))
    assert.equal(paths.length, count, selector)
    assert.ok(paths.every(Boolean))
    assert.equal(new Set(paths).size, count, selector + ' has duplicate symbols')
  }
  const checkBadges = async selector => {
    await page.waitForFunction(selector => {
      const badges = [...document.querySelectorAll(selector)]
      return badges.length && badges.every(el => {
        const b = el.getBoundingClientRect()
        return document.elementFromPoint(b.x + b.width * .35, b.y + b.height * .65) === el
      })
    }, selector)
  }
  const ready = async (path, selector) => {
    await page.goto(base + path, { timeout: 60000 })
    await el(selector).first().waitFor()
    await page.evaluate(() => document.fonts.ready)
    await page.waitForFunction(() => [...document.querySelectorAll('.map-picks button')].every(b => {
      const rect = b.getBoundingClientRect()
      return rect.left >= 0 && rect.right <= innerWidth && b.scrollWidth <= b.clientWidth + 1
    }))
  }
  try {
    const [{ hajinPins, hajinLayers }, { x01Layers }] = await Promise.all([
      import('../shared/dmz-map.mjs'), import('../shared/dmz-x01-layers.mjs'),
    ])
    await ready('/dmz/hajin#map', '.tm-glyph .map-badge')
    async function checkTargets() {
      await el('.tm-canvas').scrollIntoViewIfNeeded()
      await page.waitForFunction(() => {
        const frame = document.querySelector('.tm-canvas').getBoundingClientRect()
        const icons = [...document.querySelectorAll('.tm-glyph, .tm-tag-box, .tm-chip-in')].filter(el => getComputedStyle(el).visibility === 'visible')
        return icons.length && icons.every(el => {
          const box = el.getBoundingClientRect()
          const x = box.left + box.width / 2, y = box.top + box.height / 2
          if (x < frame.left || x > frame.right || y < frame.top || y > frame.bottom) return true
          return el.contains(document.elementFromPoint(x, y))
        })
      })
    }
    await checkTargets()
    await checkSymbols('.tm-pin--poi', hajinPins.filter(p => p.layer === 'poi').length)
    for (const name of ['exfils', 'loot', 'sam', 'bosses', 'keys']) {
      const control = el('[data-find="' + name + '"]')
      await press(control)
      assert.equal(await control.getAttribute('aria-pressed'), 'true')
      await checkTargets()
      const symbol = await control.locator('.map-badge path:last-child').getAttribute('d')
      const onMap = await el('.tm-marker .map-badge path:last-child').evaluateAll(nodes => nodes.map(n => n.getAttribute('d')))
      assert.ok(onMap.includes(symbol), 'No marker matches the ' + name + ' button')
    }
    // Gather overlapping key rooms with one tap. Large lists allow grid
    // and category search without bringing up the keyboard on open.
    const numbers = el('.tm-marker[aria-haspopup="dialog"] .tm-group-count')
    const counts = (await numbers.allTextContents()).map(Number)
    assert.ok(counts.length)
    const largest = Math.max(...counts)
    await press(numbers.nth(counts.indexOf(largest)))
    const picker = el('dialog.map-chooser[open]')
    await picker.waitFor()
    const entries = picker.locator('.map-neighbours button')
    assert.equal(await entries.count(), largest)
    if (largest > 7) {
      const square = await entries.first().locator('.square').innerText()
      const search = picker.getByRole('searchbox')
      assert.ok(!await search.evaluate(input => input === document.activeElement))
      await search.fill('missing-key-name')
      await picker.getByRole('status').waitFor()
      await search.fill('keys ' + square)
      await entries.first().waitFor()
      assert.equal(await entries.first().locator('.square').innerText(), square)
      // A non-empty native search input consumes Escape to clear its value.
      await search.fill('')
    }
    await page.keyboard.press('Escape')
    await picker.waitFor({ state: 'hidden' })
    await press(el('.tm-q--layers'))
    const keyCheck = page.getByRole('checkbox', { name: 'Key rooms', exact: true })
    assert.ok(await keyCheck.isChecked())
    await checkSymbols('.tl-row', hajinLayers.length)
    await page.getByRole('checkbox', { name: /Bosses/i }).first().check()
    assert.ok(await keyCheck.isChecked())
    await press(el('.tl-done'))
    await checkTargets()
    await el('#tm-results .tm-results-head').filter({ hasText: /Key rooms.*Bosses/i }).first().waitFor()
    await press(el('.tm-quick .overview'))
    await el('.tm-pin--poi').first().waitFor()
    await checkTargets()
    await press(el('.tm-q--layers'))
    await page.getByRole('searchbox', { name: 'Find a category' }).fill('spawn')
    await press(page.getByRole('button', { name: /Only free roam/i }))
    await el('#tm-results .tm-results-head').filter({ hasText: /Free Roam.*16/ }).waitFor()
    await checkTargets()
    await press(el('#tm-results .tm-list button').filter({ hasText: 'West of Deadtown' }).first())
    await el('[data-pin="edge-start-a7"] .tm-tag.is-on').waitFor()
    await press(el('.tc-next'))
    await el('[data-pin="clinic-b7"] .tm-pin.is-on').waitFor()

    await press(el('.tm-quick .overview'))
    await el('.tm-pin--poi').first().waitFor()
    await press(el('.tm-q--layers'))
    await press(page.getByRole('button', { name: 'Show all in Supplies' }))
    await press(el('.tl-done'))
    await checkTargets()
    await press(el('.tm-place-group .tm-group-count').first())
    await entries.first().waitFor()
    await press(entries.first())
    await picker.waitFor({ state: 'hidden' })
    await el('.tm-marker .is-on').first().waitFor()

    const [{ x01Facilities }, { x01Approaches }] = await Promise.all([
      import('../shared/dmz-x01-points.mjs'), import('../shared/dmz-x01.mjs'),
    ])
    const expected = [...x01Facilities.filter(p => !p.level).map(p => p.id), ...Object.keys(x01Approaches)]
    const checked = []
    for (const floor of ['warehouse', 'vault']) {
      await ready('/dmz/x01?floor=' + floor + '&layers=auto#areas', '.x-pin:not(.area) .map-badge')
      await checkSymbols('dialog[aria-labelledby="x-layer-title"] .row', x01Layers.length)
      assert.ok(await el('.x-pin:not(.area)').count() >= 6)
      await checkBadges('.x-count')
      await press(el('.map-key button').filter({ hasText: 'Floor lifts' }))
      await el('.legend').filter({ hasText: /Lifts.*3 matching/ }).waitFor()
      assert.equal(await el('.x-pin:not([data-layer="lift"])').count(), 0)
      await press(el('.quick .overview'))
      await el('.legend--default').waitFor()
      const links = await el('.floor-item').evaluateAll(rows => rows.map(row => new URL(row.href).searchParams.get('site')))
      for (const site of links) {
        const row = el('.floor-item[href*="site=' + site + '"]')
        await press(row)
        await el('.x-pin.active[data-site="' + site + '"]').waitFor()
        await page.waitForFunction(() => {
          const root = document.querySelector('.x-pin.active')
          return root && ['.x-symbol', '.x-label'].every(selector => {
            const node = root.querySelector(selector)
            if (!node || getComputedStyle(node).visibility !== 'visible') return false
            const r = node.getBoundingClientRect()
            return node.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2))
          })
        })
        const info = x01Facilities.find(p => p.id === site)
        if (info?.next) assert.equal(new URL(await el('.next-stop').evaluate(a => a.href)).searchParams.get('site'), info.next)
        checked.push(site)
        await page.goBack()
        await el('.floor-item').first().waitFor()
        // Wait for the browser's scroll restoration and the full-floor redraw
        // before asking Playwright to scroll the next index entry into view.
        await page.waitForFunction(() => !document.querySelector('.x-pin.active') && document.querySelectorAll('.x-pin:not(.area)').length >= 6)
        await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(() => done()))))
      }
    }
    assert.deepEqual(checked.sort(), expected.sort())
    assert.deepEqual(errors, [])
    console.log(width + '×' + height + ' · Hajin filter combinations and ' + checked.length + ' X01 destinations passed')
  } catch (error) {
    console.error(width, page.url())
    if (process.env.DMZ_SHOTS) await page.screenshot({ path: process.env.DMZ_SHOTS + '/markers-' + width + '.png' })
    throw error
  } finally { await page.close() }
}

;(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_BIN || undefined })
  try {
    const runs = await Promise.allSettled([[1440, 930], [390, 844], [320, 620]].map(([w,h]) => check(browser, w, h)))
    for (const run of runs) if (run.status === 'rejected') { console.error(run.reason); process.exitCode = 1 }
  } finally { await browser.close() }
})()
