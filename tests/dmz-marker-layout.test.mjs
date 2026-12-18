import assert from 'node:assert/strict'
import test from 'node:test'
import { compactGroups, nearestGroup, spreadMarkers } from '../shared/dmz-marker-layout.mjs'
import { hajinReports, hajinPin, mapSources, squareOf } from '../shared/dmz-map.mjs'
import { itemSquare, searchMap } from '../shared/dmz-map-view.mjs'

test('map offsets leave the selected site fixed and clear its neighbors, controls and edges', () => {
  const bounds = { left: 0, top: 0, right: 240, bottom: 165 }
  const controls = [{ left: 0, top: 0, right: 40, bottom: 60 }]
  const sites = [[104, 81], [104, 81], [104, 81], [30, 35], [230, 159]]
    .map(([x, y], i) => ({ x, y, width: 30, height: 30, fixed: i === 2, priority: i }))
  const source = structuredClone(sites)
  const offsets = spreadMarkers(sites, controls, bounds)
  assert.deepEqual(offsets[2], { dx: 0, dy: 0 })
  assert.deepEqual(offsets, spreadMarkers(sites, controls, bounds))
  assert.deepEqual(sites, source)
  const used = [...controls]
  for (const [i, { dx, dy }] of offsets.entries()) {
    const x = sites[i].x + dx, y = sites[i].y + dy
    const left = x - 15, top = y - 15, right = x + 15, bottom = y + 15
    assert.ok(left >= 0 && top >= 0 && right <= bounds.right && bottom <= bounds.bottom)
    assert.ok(used.every(b => left >= b.right || right <= b.left || top >= b.bottom || bottom <= b.top))
    used.push({ left, top, right, bottom })
  }
})

test('crowded districts keep a real anchor, preserve the selection and split again on zoom', () => {
  const pin = (x, ...members) => ({ anchor: [x, 0], members, top: members[0] })
  const groups = [pin(26, 'a'), pin(4, 'b', 'c'), pin(56, 'd'), pin(5, 'selected')]
  const gap = { x: 32, y: 32 }
  const compact = compactGroups(groups, 1, gap)
  assert.deepEqual(compact.map(g => g.members), [['b', 'c', 'a'], ['d'], ['selected']])
  assert.deepEqual(compact[0].anchor, [4, 0])
  assert.ok(compact[0].shared)
  assert.deepEqual(groups[1].members, ['b', 'c'])
  assert.equal(compactGroups(groups, 2, gap).length, 4)
})

test('a service joins only its closest overlapping group and leaves the selected marker alone', () => {
  const groups = [
    { top: 'selected', anchor: [10, 10] },
    { top: 'west', anchor: [2, 10] },
    { top: 'east', anchor: [16, 9] },
  ]
  const gap = { x: 20, y: 12 }
  assert.equal(nearestGroup(groups, [10, 10], 2, gap), groups[2])
  assert.equal(nearestGroup(groups, [10, 10], 4, gap), undefined)
  assert.equal(nearestGroup(groups, [10, 16], 2, gap), undefined)
})

test('the December Hajin survey distinguishes matched approaches and single-source services', () => {
  const updated = hajinReports.filter(r => r.checked === '18 Dec 2026' && r.sources.includes('codcentral-map'))
  const added = hajinReports.filter(r => r.added === '18 Dec 2026' && ['sam', 'bounty'].includes(r.type))
  const counts = rows => rows.reduce((result, { type }) => {
    result[type] = (result[type] || 0) + 1
    return result
  }, {})
  assert.deepEqual(counts(updated), { 'key-room': 33, 'supply-drop': 11, exfil: 4, bounty: 1, sam: 2 })
  assert.deepEqual(counts(added), { sam: 5, bounty: 3 })
  assert.ok(updated.every(r => new Set(r.sources).size > 1))
  assert.ok(added.every(r => r.confidence === 'reported'))
  for (const report of [...updated, ...added]) {
    assert.ok(report.sources.every(id => mapSources[id]?.url), report.id)
    assert.equal(report.precision, 'near', report.id)
    assert.equal(report.gridOnly, undefined, report.id)
    assert.equal(report.square, squareOf(report.at), report.id)
    assert.equal(itemSquare(report), report.square)
    assert.ok(searchMap(report.square).sourced.includes(report), report.id)
  }
})

test('edge starts have an independent filter, a matching grid and a follow-up landmark', () => {
  const starts = hajinReports.filter(r => r.type === 'deploy')
  assert.equal(starts.length, 16)
  assert.equal(new Set(starts.map(r => r.square)).size, 16)
  for (const report of starts) {
    assert.equal(report.square, report.squares[0], report.id)
    assert.equal(report.precision, 'near', report.id)
    assert.equal(report.confidence, 'reported')
    assert.ok(hajinPin(report.nextPin)?.at, report.id)
    assert.ok(searchMap(report.square).sourced.includes(report))
  }
})

test('a mapped SAM is indexed at its approach even when the nearest landmark is across the grid line', () => {
  for (const [id, square] of [['sam-site-imjin-farmland', 'C8'], ['sam-site-cheongun-village', 'F5']]) {
    const report = hajinReports.find(r => r.id === id)
    assert.equal(itemSquare(report), square)
    const other = searchMap(hajinPin(report.anchor).square)
    assert.ok(![...other.placeIn, ...other.sourced].includes(report))
  }
})
