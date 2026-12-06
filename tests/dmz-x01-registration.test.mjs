import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dmzKeys } from '../shared/dmz-keys.mjs'
import { x01Areas, x01Centers, x01Floors, x01FloorFor, x01Approaches, x01Stairs } from '../shared/dmz-x01.mjs'

test('every X01 area and saved room opens on its own floor, including old generator links', () => {
  for (const area of x01Areas) {
    const [x,y] = x01Centers[area.id]
    assert.ok(x > 0 && x < 1200 && y > 0 && y < 1100)
    if (area.id !== 'power-generators') assert.equal(x01FloorFor(area, 'warehouse'), area.floor)
  }
  const power = x01Areas.find(a => a.id === 'power-generators')
  for (const f of x01Floors) assert.equal(x01FloorFor(power, f.id), f.id)
  const rooms = dmzKeys.flatMap(k => k.rooms.filter(r => r.region === 'x01'))
  for (const room of rooms) assert.ok(x01Centers[room.x01Area], room.report)
  for (const [site, pos] of Object.entries(x01Approaches)) {
    const room = rooms.find(r => r.report === site)
    assert.ok(room, site)
    const [x,y] = x01Centers[room.x01Area]
    if (room.x01Area === 'motor-pool') {
      // Above the southwest workshop, beyond the radius of the central hall.
      assert.ok(pos[0] >= 425 && pos[0] <= 525 && pos[1] >= 925 && pos[1] <= 951, site)
    } else assert.ok(Math.hypot(x-pos[0], y-pos[1]) < 160, site)
  }
  assert.ok(!Object.keys(x01Approaches).some(id => id.includes('deep-vault')))
})

test('floor art shares one extent, generator landmarks and all eight stair pairs without external imagery', () => {
  for (const f of x01Floors) {
    const svg = readFileSync(new URL('../public/dmz/x01/' + f.id + '.svg', import.meta.url), 'utf8')
    assert.match(svg, /viewBox="0 0 1200 1100"/)
    assert.doesNotMatch(svg, /<image|href=|<script/)
    for (const x of [906,944,982]) assert.ok(svg.includes('cx="' + x + '" cy="377"'))
    for (const [x,y] of x01Stairs) assert.ok(svg.includes('x="' + (x-10) + '" y="' + (y-8) + '" width="20" height="16"'))
  }
})

test('X01 stations, search areas and shared approaches preserve every key destination', async () => {
  const { x01Facilities, x01PointForSite, x01PointLink, x01PointSources } = await import('../shared/dmz-x01-points.mjs')
  const { dmzOrders } = await import('../shared/dmz.mjs')
  const rooms = dmzKeys.flatMap(k => k.rooms.filter(r => r.region === 'x01'))
  assert.equal(new Set(x01Facilities.map(p => p.id)).size, x01Facilities.length)
  for (const p of x01Facilities) {
    assert.ok(x01Centers[p.area], p.area)
    assert.ok(p.at[0] > 0 && p.at[0] < 1200 && p.at[1] > 0 && p.at[1] < 1100)
    assert.deepEqual(x01PointLink(p).query, { area: p.area, site: p.id })
    assert.ok(p.sources.length && p.sources.every(id => x01PointSources[id]?.[1].startsWith('https://')))
    for (const order of p.orders || []) assert.ok(dmzOrders.some(o => o.id === order), order)
    for (const id of p.keySites || []) {
      assert.equal(x01PointForSite(id), p)
      assert.equal(rooms.find(r => r.report === id)?.x01Area, p.area, id)
    }
    for (const id of p.makes || []) assert.ok(x01Approaches[id], id)
  }
  for (const n of [106,301,406]) assert.equal(x01PointForSite('x01-deep-vault-' + n + '-site-1').id, 'vault-' + n)
  assert.match(x01PointForSite('x01-super-user-data-access-keycard-site-1').precision, /Approach only/)
  assert.deepEqual(rooms.filter(r => !x01Approaches[r.report] && !x01PointForSite(r.report)).map(r => r.report).sort(),
    ['x01-archive-closet-site-1'])
})

test('facility names select the correct saved site and the approach square stays separate', async () => {
  const { orderedKeyRooms, rankKey, keySquares } = await import('../shared/dmz-keys.mjs')
  for (const [name, id] of [['Data Center encoder', 'x01-encodable-blank-keycard'], ['Cargo Bay shaft', 'x01-staff-emergency-exfil-keycard']]) {
    const key = dmzKeys.find(k => k.id === id)
    assert.ok(rankKey(key, name))
    assert.equal(orderedKeyRooms(key, name)[0].report, id + '-site-2')
  }
  const vault = dmzKeys.find(k => k.id === 'x01-deep-vault-406')
  assert.ok(rankKey(vault, 'D3'))
  assert.ok(!keySquares(vault).includes('D3'))
})

test('field printer recipe searches identify the station separately from acquisition', async () => {
  const { dmzLookupItems, itemMapSpots } = await import('../shared/dmz-item-lookup.mjs')
  const recipe = dmzLookupItems.find(i => i.id === 'x01-encodable-blank-keycard-recipe')
  const target = itemMapSpots(recipe)[0]
  assert.match(target.action, /printer/i)
  assert.match(target.href, /site=field-printer/)
  assert.doesNotMatch(recipe.get || '', /mezzanine/)
})

test('stacked vault approaches stay in the shared survey frame and keep distinct levels', async () => {
  const { vaultStops, x01PointForSite } = await import('../shared/dmz-x01-points.mjs')
  const wing = readFileSync(new URL('../public/dmz/x01/vault-wing.svg', import.meta.url), 'utf8')
  assert.match(wing, /viewBox="175 98 230 230"/)
  assert.doesNotMatch(wing, /<image|href=|<script/)
  assert.deepEqual(vaultStops.map(p => p.level), [undefined, 'Level 1', 'Level 2', 'Level 3', 'Level 4', 'Core Room'])
  for (const p of vaultStops.filter(p => p.level)) {
    const [x, y] = p.at
    assert.ok(x > 175 && x < 405 && y > 98 && y < 328)
    assert.equal(p.precision, 'Approximate approach')
  }
  assert.equal(x01PointForSite('x01-vault-drc-locker-key-site-1').id, 'vault-core')
  assert.equal(x01PointForSite('vault-202').keySites, undefined)
})
