import test from 'node:test'
import assert from 'node:assert/strict'
import { dmzLevels, findLevels } from '../shared/dmz-levels.mjs'
import { x01Areas, x01Floors, x01Matches } from '../shared/dmz-x01.mjs'
import { dmzKeys, filterKeys } from '../shared/dmz-keys.mjs'
import { dmzIntel } from '../shared/dmz-intel.mjs'
import { dmzOrderChapters } from '../shared/dmz.mjs'
import { itemSquare, squareLine } from '../shared/dmz-map-view.mjs'
import { hajinReports } from '../shared/dmz-map.mjs'

test('the searchable level track and Intel share every reward', () => {
  assert.deepEqual(dmzLevels.map(item => item.level), Array.from({ length: 70 }, (_, i) => i + 1))
  assert.equal(findLevels('54 Ballistic Gel').length, 1)
  assert.equal(findLevels('level 40')[0].reward.includes('25%'), true)
  assert.match(findLevels('34')[0].reward, /disagree/)
  const track = dmzIntel.find(entry => entry.id === 'level-unlocks-1-to-70')
  assert.deepEqual(track.details, dmzLevels.map(item => ['Level ' + item.level, item.reward]))
})

test('X01 search includes room references, punctuation variants and key aliases', () => {
  assert.equal(new Set(x01Areas.map(a => a.id)).size, x01Areas.length)
  for (const area of x01Areas) assert.ok(x01Floors.some(floor => floor.id === area.floor))
  for (const [term, id] of [['G5', 'main-warehouse'], ['I5', 'data-center'], ['C1', 'deep-vault'],
    ['F4', 'tech-lab'], ["Superintendent's Office", 'main-warehouse'], ['Captain', 'main-warehouse'],
    ['X01 Vault Access Keycard', 'deep-vault']]) {
    assert.ok(x01Matches(term, dmzKeys).some(area => area.id === id), term)
  }
  for (const query of ['Nenshin IT Room', 'Netshin IT Room', 'X01 Vault Access Keycard']) {
    assert.ok(filterKeys(dmzKeys, { query }).length, query)
  }
})

test('underground results group at the transfer and never claim a surface encounter', () => {
  const below = hajinReports.filter(report => report.below === 'X01')
  assert.ok(below.length)
  for (const report of below) {
    assert.equal(itemSquare(report), 'B0')
    assert.match(squareLine(report), /transfer/)
  }
})

test('old Intel field notes and disputed Order rewards stay aligned with the tracker', () => {
  const aliases = dmzIntel.filter(entry => entry.orderAlias)
  assert.equal(aliases.length, 7)
  for (const entry of aliases) {
    const current = dmzIntel.find(item => item.id === 'order-' + entry.orderAlias)
    assert.ok(current.tracked)
    assert.equal(entry.summary, current.summary)
    assert.deepEqual(entry.details.slice(0, current.details.length), current.details)
  }
  for (const chapter of dmzOrderChapters().filter(group => group.rewardNote)) {
    for (const order of chapter.orders) {
      assert.ok(dmzIntel.find(item => item.id === 'order-' + order.id).note.includes(chapter.rewardNote))
    }
  }
})
