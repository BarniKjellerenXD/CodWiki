// Run once per built revision with the site origin and a separate output directory.
// Optional third argument filters case IDs by regular expression. No saved progress is reused.
const { chromium, devices } = require(process.env.PLAYWRIGHT_MODULE || 'playwright')
const fs = require('fs'),
  path = require('path')
const [base, stage, subset = ''] = process.argv.slice(2)
if (!stage) throw Error('Pass a site origin and an output directory')
const dir = path.resolve(stage)
fs.mkdirSync(dir, { recursive: true })
const clinics = ['d3', 'c4', 'f4', 'd5', 'b5', 'e7', 'f7', 'b7', 'h5']
const cases = [
  ['map', '/dmz/hajin/map'],
  ['threat', '/dmz/hajin/map?view=threat'],
  ['clinics', '/dmz/hajin/map?layer=clinic'],
  ...clinics.map((key) => ['clinic-' + key, '/dmz/hajin/map?pin=clinic-' + key + '&layer=clinic']),
  ['floor-lower', '/dmz/x01?area=deep-vault#areas'],
  ['floor-upper', '/dmz/x01?area=cargo-bay#areas'],
  ['pcb', '/dmz/items', 'PCB'],
  ['executive', '/dmz/stash', 'Executive Room keycard'],
  ['vault', '/dmz/x01?area=deep-vault#areas'],
  ['warehouse', '/dmz/x01?area=cargo-bay#areas'],
  ...clinics.map((key) => ['roof-' + key, '/dmz/hajin/map?pin=clinic-' + key + '&layer=clinic']),
  ['rail', '/dmz/stash', 'Rail Depot Storage'],
  ['wharf', '/dmz/stash', 'Songdo Wharf'],
  ['key', '/dmz/stash', 'Counting Room Vault key'],
  ['alias', '/dmz/stash', 'Nenshin IT'],
  ['location', '/dmz/stash', 'Heavenly Luck'],
  ['partial', '/dmz/stash', 'fire stat'],
  ['item', '/dmz/items', 'Rigid Synthetics'],
  ['printer', '/dmz/printer', 'Rigid Synthetics'],
]
async function capture(b, mobile) {
  const profile = mobile ? 'phone' : 'desktop',
    c = await b.newContext({
      ...(mobile ? devices['iPhone 13'] : { viewport: { width: 1440, height: 900 } }),
      deviceScaleFactor: 1,
      reducedMotion: 'reduce',
    })
  const p = await c.newPage()
  p.setDefaultTimeout(20000)
  p.on('pageerror', (e) => {
    process.exitCode = 1
    console.error('ERROR', profile, new URL(p.url()).pathname, e.message)
  })
  for (const [id, url, query] of cases) {
    if (subset && !id.match(new RegExp(subset))) continue
    const file = path.join(dir, profile + '-' + id)
    const r = await p.goto(base + url, { waitUntil: 'load', timeout: 60000 })
    if (r.status() !== 200) throw Error(url + ' ' + r.status())
    if (url.includes('hajin/map')) {
      await p.waitForFunction(() => document.querySelector('.tm-canvas img.leaflet-image-layer:not(.tm-close-up)')?.naturalWidth > 0)
      if (id.startsWith('clinic-')) await p.locator('[data-pin="' + id + '"]').waitFor({ state: 'attached' })
      if (id.startsWith('roof-')) {
        const zoom = p.getByRole('button', { name: 'Zoom in', exact: true }).first()
        await p
          .getByRole('button', { name: /^zoom to$/i })
          .first()
          .waitFor()
        for (let i = 0; i < 16 && !(await zoom.isDisabled()); i++) {
          await zoom.click()
          await p.waitForTimeout(90)
        }
        await p
          .getByRole('button', { name: /^zoom to$/i })
          .first()
          .click()
        console.log(
          'map width',
          id,
          await p
            .locator('.tm-canvas img.leaflet-image-layer:not(.tm-close-up)')
            .first()
            .evaluate((e) => e.getBoundingClientRect().width),
        )
      }
      if (id === 'clinics') {
        const btn = p.locator('[data-find="clinics"]')
        if (!(await btn.isVisible())) {
          if (await p.locator('.tm-workspace-seg').isVisible())
            await p.locator('.tm-workspace-seg button').first().click()
          else await p.locator('.tm-workspace-filters').click()
        }
        if ((await btn.getAttribute('aria-pressed')) !== 'true') await btn.click()
        if (mobile && (await p.locator('.tm-workspace-hide').isVisible())) await p.locator('.tm-workspace-hide').click()
      }
    } else if (query) {
      const field = p.getByRole('searchbox', { name: id === 'printer' ? /Filter recipes/i : url === '/dmz/items' ? /Search items/i : /Search keys/i }).first()
      await field.fill(query)
      await field.blur()
      if ((await field.inputValue()) !== query) throw Error('Query reset: ' + query)
    } else {
      await p.locator('#areas').waitFor()
      if (await p.getByRole('button', { name: 'Fit floor' }).count())
        await p.waitForFunction(() => document.querySelector('.canvas img.leaflet-image-layer')?.naturalWidth > 0)
      await p
        .locator(id.startsWith('floor-') ? '.diagram, .canvas.leaflet-container' : '#areas')
        .evaluate((e, floor) => e.scrollIntoView({ block: floor ? 'center' : 'start' }), id.startsWith('floor-'))
    }
    await p.evaluate(() => document.fonts.ready)
    await p.waitForTimeout(450)
    await p.screenshot({ path: file + '.png', animations: 'disabled' })
    fs.writeFileSync(
      file + '.txt',
      new URL(p.url()).pathname +
        ' ' +
        url +
        ' ' +
        (query || '') +
        '\n' +
        (await p.locator('body').innerText()).slice(0, 12000),
    )
    console.log(profile, id)
  }
  await c.close()
}
;(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_BIN })
  try {
    const results = await Promise.allSettled([capture(b, false), capture(b, true)])
    for (const r of results)
      if (r.status === 'rejected') {
        console.error(r.reason)
        process.exitCode = 1
      }
  } finally {
    await b.close()
  }
})()
