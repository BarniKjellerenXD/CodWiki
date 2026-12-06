import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dmzKeys, rankKey, orderedKeyRooms } from '../shared/dmz-keys.mjs'
import { dmzLookupItems } from '../shared/dmz-item-lookup.mjs'
import { dmzIllustrations } from '../shared/dmz-illustrations.mjs'
import { x01Facilities, x01PointForSite } from '../shared/dmz-x01-points.mjs'
import { x01Approaches, x01FloorStairs, x01Square } from '../shared/dmz-x01.mjs'
import { x01Layers, parseX01Layers, encodeX01Layers, matchesX01Layers, x01MarkerLayers } from '../shared/dmz-x01-layers.mjs'

test('bookmarks distinguish automatic detail, hidden symbols and an explicit layer selection', () => {
  for (const selection of [null, [], ['exit'], ['keys', 'ammo'], x01Layers.map(l => l.id)]) {
    assert.deepEqual(parseX01Layers(encodeX01Layers(selection)), selection)
  }
  assert.deepEqual(parseX01Layers('ammo,gone,ammo,keys'), ['keys', 'ammo'])
  for (const invalid of ['old', '', undefined, ['exit']]) assert.equal(parseX01Layers(invalid), null)
})

test('each facility has a filter, with shared stations and exits indexed by purpose', () => {
  for (const p of x01Facilities) {
    assert.ok(x01MarkerLayers(p).length, p.id)
    assert.ok(matchesX01Layers(p, null))
    assert.ok(!matchesX01Layers(p, []))
  }
  for (const [id, primary] of [['medical-shaft', 'exit'], ['cargo-shaft', 'exit'], ['data-encoder', 'encoder'], ['supply-encoder', 'encoder']]) {
    const p = x01PointForSite(id)
    assert.equal(x01MarkerLayers(p)[0], primary)
    assert.ok(matchesX01Layers(p, ['keys']))
  }
  assert.equal(x01Facilities.filter(p => matchesX01Layers(p, ['ammo'])).length, 10)
  assert.equal(x01Facilities.filter(p => matchesX01Layers(p, ['encounter'])).length, 5)
})

test('registered squares and older guide labels both resolve the right key or station', () => {
  const key = id => dmzKeys.find(k => k.id === 'x01-' + id)
  for (const [site, at] of Object.entries(x01Approaches)) {
    assert.ok(rankKey(dmzKeys.find(k => k.rooms.some(r => r.report === site)), x01Square(at)))
  }
  for (const square of ['D2', 'D3', 'C2']) assert.ok(rankKey(key('deep-vault-106'), square), square)
  for (const square of ['G3', 'F2']) assert.ok(rankKey(key('super-user-data-access-keycard'), square))
  assert.equal(orderedKeyRooms(key('encodable-blank-keycard'), 'I-5')[0].x01Area, 'data-center')
  assert.equal(x01Square([3, 86]), 'B2')
  for (const f of ['warehouse', 'vault']) assert.equal(x01FloorStairs(f).length, 9)
})

test('each illustration has a lookup ID, a real WebP cell, and its own appearance reference', () => {
  const ids = new Set([...dmzKeys, ...dmzLookupItems].map(x => x.id))
  const seen = new Map()
  for (const [id, art] of dmzIllustrations) {
    assert.ok(ids.has(id), id)
    assert.match(art.source, /^https:\/\/(codcentral\.net|missionkey\.io)\//)
    assert.ok(Number.isInteger(art.index) && art.index >= 0 && art.index < art.columns ** 2)
    const file = readFileSync(new URL('../public/dmz/illustrations/' + art.sheet + '.webp', import.meta.url))
    assert.equal(file.toString('ascii', 8, 12), 'WEBP')
    const cell = art.sheet + '/' + art.index
    if (seen.has(cell)) assert.ok(art.shared && seen.get(cell).shared, cell)
    seen.set(cell, art)
  }
  assert.ok(dmzIllustrations.has('printed-circuit-board'))
  assert.ok(dmzIllustrations.has('x01-archive-closet'))
  assert.ok(!dmzIllustrations.has('x01-super-user-data-access-keycard'))
})
