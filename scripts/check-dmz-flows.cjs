// Run against a built site, with the optional Playwright setup described in
// check-dmz-map-workspace.cjs. Only isolated browser contexts receive test saves.
const assert = require('node:assert/strict')
const { chromium, devices } = require(process.env.PLAYWRIGHT_MODULE || 'playwright')
const base = process.argv[2] || 'http://127.0.0.1:3000'
const orders = 'codwiki-dmz-orders-v1'
const keys = 'codwiki-dmz-keys-v1'

async function check(browser, phone) {
  const profile = phone ? 'touch' : 'desktop'
  const context = await browser.newContext({
    ...(phone ? devices['iPhone 13'] : { viewport: { width: 1440, height: 900 } }),
    reducedMotion: 'reduce',
  })
  const page = await context.newPage()
  const errors = []
  page.setDefaultTimeout(30000)
  page.on('pageerror', error => errors.push(error.message))
  const hit = locator => phone ? locator.tap() : locator.click()
  const visit = async path => {
    // Exercise a fresh document load even when only the hash changes.
    if (new URL(page.url()).pathname === path.split(/[?#]/)[0]) await page.goto('about:blank')
    const response = await page.goto(base + path)
    assert.equal(response.status(), 200, path)
    await page.waitForFunction(() => document.querySelector('#__nuxt')?.hasAttribute('data-v-app') || document.querySelector('.dmz-page, .tm-canvas, .fg-wrap'))
  }
  const snap = async name => {
    if (process.env.DMZ_SHOTS) await page.screenshot({ path: process.env.DMZ_SHOTS + '/' + profile + '-' + name + '.png' })
  }
  const saved = name => page.evaluate(key => JSON.parse(localStorage.getItem(key)), name)
  try {
    await visit('/dmz/orders')
    await page.evaluate(([o, k]) => {
      localStorage.setItem(o, JSON.stringify({ version: 1, counts: { 'run-over-enemies': 3 }, collapsed: { 'eye-in-the-sky': true } }))
      localStorage.setItem(k, JSON.stringify({ version: 1, marks: { 'bank-branch-vault-access': 'held' } }))
    }, [orders, keys])
    await page.reload()
    await visit('/dmz/orders#order-watch-for-bumps')
    const old = page.locator('#order-watch-for-bumps')
    const counter = count => old.getByRole('button', { name: new RegExp(count + ' of 7') })
    await hit(counter(3))
    await page.reload()
    await counter(4).waitFor()
    await hit(old.getByRole('button', { name: /remove one/ }))
    await counter(3).waitFor()
    const search = page.getByRole('searchbox', { name: 'Search DMZ Orders' })
    await search.fill('healer')
    await page.locator('#order-healer-page-10').waitFor()
    assert.equal(await page.locator('.ord').count(), 2)
    await hit(page.getByRole('button', { name: 'X01', exact: true }))
    assert.equal(await page.locator('.ord').count(), 0)
    await search.fill('source code')
    const code = page.locator('#order-x01-source-code')
    await hit(code.locator('.ord-task'))
    assert.equal((await saved(orders)).counts['x01-download-codes-and-exfil'], 1)
    assert.equal((await saved(orders)).counts['run-over-enemies'], 3)
    assert.equal((await saved(orders)).collapsed['eye-in-the-sky'], true)
    await snap('orders')
    await page.reload()
    await visit('/dmz/orders#order-x01-source-code')
    await code.locator('.ord-task[aria-pressed=true]').waitFor()
    await hit(code.getByRole('link', { name: 'Data Center' }))
    await page.locator('.readout').getByRole('heading', { name: 'Data Center dark room', exact: true }).waitFor()
    await page.locator('.readout .location', { hasText: 'Data Center · Lower floor' }).waitFor()
    await visit('/dmz/orders#page-underground-1-2')
    await page.locator('#page-underground-1-2').waitFor()
    console.log(profile, 'Orders search, map filter, counters, old saves, reload and anchors passed')

    await visit('/dmz/stash#key-bank-branch-vault-access')
    await page.locator('#key-bank-branch-vault-access').getByRole('button', { name: 'Held', pressed: true }).waitFor()
    const closeDetails = async () => {
      await hit(page.getByRole('button', { name: 'Close details' }))
      await page.locator('dialog.fg-detail').waitFor({ state: 'detached' })
    }
    await closeDetails()
    const keySearch = page.getByRole('searchbox', { name: 'Search keys' })
    const places = page.getByRole('combobox', { name: 'Area' })
    await places.selectOption({ index: 1 })
    await page.getByRole('button', { name: 'Reset filters' }).waitFor()
    assert.ok(await page.locator('.fg-result').count() > 0)
    await places.selectOption('all')
    await keySearch.fill('fire station storage')
    await hit(page.locator('.fg-result').first())
    const fire = page.locator('#key-fire-station-storage')
    await fire.waitFor()
    assert.match(await fire.innerText(), /Get it\s+Check the station itself/i)
    assert.match(await fire.innerText(), /2 more locations/)
    await hit(fire.getByRole('button', { name: 'Held', exact: true }))
    assert.equal((await saved(keys)).marks['fire-station-storage'], 'held')
    assert.equal((await saved(keys)).marks['bank-branch-vault-access'], 'held')
    await snap('stash')
    await closeDetails()
    await keySearch.fill('Fire Station Storage NuriGO East')
    await hit(page.locator('.fg-result').first())
    await hit(fire.getByRole('link', { name: /Show.*on map.*NuriGO East/ }))
    await page.waitForURL(/hajin\?pin=fire-station-storage-nurigo-east#map/)
    const card = page.getByRole('region', { name: 'Selected site' })
    await card.getByRole('heading', { name: /NuriGO East/i }).waitFor()
    await card.getByRole('button', { name: 'Held', exact: true, pressed: true }).waitFor()
    await page.reload()
    await card.getByRole('heading', { name: /NuriGO East/i }).waitFor()
    await visit('/dmz')
    const lookup = page.getByRole('searchbox', { name: 'Search the DMZ field guide' })
    for (const [query, selector, name] of [
      ['Rail Depot Storage', '#key-train-depot-storageroom', 'Train Depot Storageroom'],
      ['Nenshin IT', '#key-nenshin-it-room', 'Netshin IT Room'],
      ['Rigid Syn', '#item-rigid-synthetics', 'Rigid Synthetics'],
      ['PCB', '#item-printed-circuit-board', 'Printed Circuit Board'],
    ]) {
      await lookup.fill(query)
      await hit(page.locator('.fg-result').first())
      const first = page.locator('.fg-detail .lookup-result')
      await first.getByRole('heading', { name, exact: true }).waitFor()
      assert.equal(await first.getAttribute('id'), selector.slice(1))
      assert.match(await first.innerText(), /Get it/i)
      await closeDetails()
    }
    await lookup.fill('Bank Branch Vault Access Songdo Wharf')
    await hit(page.locator('.fg-result').first())
    const bankKey = page.locator('#key-bank-branch-vault-access')
    await bankKey.getByRole('link', { name: /Show.*on map.*Songdo Wharf/ }).waitFor()
    await visit('/dmz/stash?q=key#key-x01-executive-room')
    await page.locator('dialog[open] #key-x01-executive-room').waitFor()
    await visit('/dmz/stash#key-x01-deep-vault-406')
    await hit(page.locator('#key-x01-deep-vault-406').getByRole('link', { name: /Find Room 406/ }))
    await page.waitForURL(url => url.pathname === '/dmz/x01' && url.searchParams.get('site') === 'x01-deep-vault-406-site-1')
    await page.locator('.readout .dmz-mono', { hasText: 'Deep Vault' }).waitFor()
    await page.locator('.x-pin.door.active').waitFor()
    await page.locator('.waypoint').getByRole('heading', { name: 'Room 406', exact: true }).waitFor()
    assert.match(await page.locator('.waypoint strong').innerText(), /^Level 4/)
    await page.locator('.lookup input[type=search]').fill('Executive Room')
    await hit(page.locator('.matches a', { hasText: 'Executive Room' }))
    await page.locator('.readout h2', { hasText: 'Executive Room' }).waitFor()
    await page.locator('.x-pin.door.active').waitFor()
    await snap('x01')
    console.log(profile, 'Stash marks, Hajin room and X01 lookup passed')

    await visit('/dmz/hajin/map?pin=hanex-branch-vault-songdo-wharf&layer=bank')
    await card.getByRole('heading', { name: /Songdo Wharf/i }).waitFor()
    await visit('/dmz/hajin/map')
    await page.locator('.tm-canvas img.leaflet-image-layer').waitFor()
    const panel = page.locator('.tm-workspace-filters')
    for (const [filter, id, total] of [['banks', 'bank-wolves-stadium-north', 5], ['fires', 'fire-e4', 6]]) {
      const chip = page.locator('[data-find="' + filter + '"]')
      if (!await chip.isVisible()) await hit(panel)
      await hit(chip)
      await page.locator('[data-pin="' + id + '"]').waitFor({ state: 'attached' })
      const prefix = filter === 'banks' ? 'bank-' : 'fire-'
      assert.equal(await page.locator('[data-pin^="' + prefix + '"]').count(), total)
    }
    await snap('map')
    await visit('/dmz/hajin?pin=lost-supply-drop-spot-under-the-hajin-river-bridge-c7#map')
    await card.getByRole('heading', { name: /supply drop/i }).waitFor()
    await visit('/dmz/intel#intel-xl1')
    await page.waitForURL(/\/dmz\/x01#intel-xl1/)
    await page.getByRole('dialog').waitFor()
    await visit('/dmz/intel#intel-healer-page-10')
    await page.waitForURL(/\/dmz\/orders#order-healer-page-10/)
    await page.locator('#order-healer-page-10 .ord-task').first().waitFor()
    await visit('/dmz/printer')
    const recipeSearch = page.getByRole('searchbox', { name: 'Filter recipes' })
    await recipeSearch.fill('Rigid Synthetics')
    const rigid = page.locator('#material-result-rigid-synthetics')
    await rigid.getByRole('heading', { name: 'Rigid Synthetics' }).waitFor()
    await rigid.getByRole('link', { name: /Show area on map.*Imjin Farmland/ }).waitFor()
    await recipeSearch.fill('Staff Emergency')
    await page.getByRole('combobox', { name: 'Category' }).selectOption('Keys')
    for (const station of ['fob', 'x01']) {
      await page.getByRole('combobox', { name: 'Printer', exact: true }).selectOption(station)
      await hit(page.getByRole('button', { name: /^One more Staff Emergency Exfil Keycard/ }))
    }
    await page.reload()
    await page.locator('.pr-station-plan').nth(1).waitFor({ state: 'attached' })
    const totals = await page.locator('.pr-station-plan').evaluateAll(plans => plans.map(plan =>
      Object.fromEntries([...plan.querySelectorAll('.pr-totals li')].map(row => [
        row.querySelector('.pr-total-name').firstChild.textContent.trim(), Number(row.querySelector('.pr-total-n').textContent),
      ]))
    ))
    assert.deepEqual(totals, [
      { Electronics: 80, 'Printed Circuit Board': 6, 'Control Unit': 10 },
      { CPU: 2, 'Printed Circuit Board': 4, 'Control Unit': 8 },
    ])
    console.log(profile, 'separate FOB and X01 print totals survived reload')
    await visit('/dmz/guide#levels')
    await page.getByRole('searchbox', { name: 'Level or reward' }).fill('54')
    await page.locator('#levels dd', { hasText: 'Ballistic Gel' }).waitFor()
    await visit('/dmz/operators#roster')
    const roster = page.getByRole('searchbox', { name: 'Search Operator unlocks' })
    await roster.fill('DMZ level 19')
    await page.locator('.tt-roster').getByRole('heading', { name: 'Hector' }).waitFor()
    await roster.fill('BlackCell')
    await page.locator('.tt-roster').getByRole('heading', { name: 'XERO' }).waitFor()
    console.log(profile, 'Bank/fire, old pins and Intel aliases, level and Operator lookup passed')
    assert.deepEqual(errors, [])
  } catch (error) {
    console.error(profile, new URL(page.url()).pathname, errors)
    await snap('failure')
    throw error
  } finally { await context.close() }
}

async function main() {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_BIN || undefined })
  try {
    const checks = await Promise.allSettled([false, true].map(phone => check(browser, phone)))
    for (const result of checks) if (result.status === 'rejected') { console.error(result.reason); process.exitCode = 1 }
  } finally { await browser.close() }
}
main().catch(error => { console.error(error); process.exitCode = 1 })
