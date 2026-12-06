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
