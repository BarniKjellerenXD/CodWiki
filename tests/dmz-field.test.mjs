import test from 'node:test'
import assert from 'node:assert/strict'
import { fieldGroups, featured, allRecords, byUid, fieldRecord, recordPath, searchField } from '../shared/dmz-field.mjs'
import { codmunityItems, codmunityTrees, centralItems, centralDoors, containerSurvey } from '../shared/dmz-reference.mjs'
import { dmzLevels } from '../shared/dmz-levels.mjs'
import { itemLevels } from '../shared/dmz-item-levels.mjs'
import { linkedRecords, materialsOf, recipesUsing, recipeCostSource, referencesFor, upgradeRecord } from '../shared/dmz-links.mjs'
import { keyPickup, orderedKeyRooms } from '../shared/dmz-keys.mjs'
import { bossKeys, keyBoss, matchesBoss, pickupLinks, storyRuns } from '../shared/dmz-objectives.mjs'
import { recipeName, printerRecipes } from '../shared/dmz-stations.mjs'
import { anySource } from '../shared/dmz-sightings.mjs'
import { hajinReport } from '../shared/dmz-map.mjs'
import { upgradeLines, upgradeTiers, upgradeRequirements, normalizeLevels, upgradesFor } from '../shared/dmz-upgrades.mjs'
import { trades, tradedRewards, remainingTrades, tradesFor } from '../shared/dmz-resupply.mjs'

test('guide records are unique, saveable and have navigable links', () => {
  const seen = new Set()
  for (const [kind, entries] of Object.entries(fieldGroups)) {
    for (const data of entries) {
      const uid = kind + '-' + data.id
      assert.match(uid, /^(?:item|key|boss|trait)-[a-z0-9-]+$/)
      assert.ok(!seen.has(uid), uid)
      seen.add(uid)
      const row = byUid(uid)
      assert.equal(row.data, data)
      assert.ok(row.name && row.type && row.subtitle, uid)
      assert.ok(recordPath(row).endsWith('#' + uid))
      for (const id of data.sources || []) assert.ok(anySource(id), uid + ' source ' + id)
    }
    assert.ok(featured[kind].every(r => entries.includes(r)), kind)
  }
  assert.equal(allRecords.length, seen.size)
  assert.equal(byUid('item-semtex'), byUid('item-sticky-grenade'))
  assert.equal(fieldGroups.key.reduce((sum, key) => sum + key.rooms.length, 0), 99)
})

test('reviewed tables resolve to the item, recipe, key or trait that they describe', () => {
  const sizes = [codmunityItems, codmunityTrees, centralItems, centralDoors, containerSurvey].map(data => Object.keys(data).length)
  assert.deepEqual(sizes, [173, 60, 162, 57, 132])
  for (const [id, ref] of Object.entries(codmunityItems)) {
    const row = byUid('item-' + id) || byUid('key-' + id)
    assert.ok(row, id)
    assert.ok(referencesFor(row).some(([, url]) => url === 'https://codmunity.gg/dmz/items' + (ref.page ? '/' + ref.page : '')))
  }
  for (const [id, tree] of Object.entries(codmunityTrees)) {
    const row = byUid('trait-' + id)
    assert.equal(row.tree.toLowerCase(), tree, id)
    assert.equal(referencesFor(row)[0][0], 'CODMunity')
  }
  for (const [id, ref] of Object.entries(centralItems)) {
    const row = byUid('item-' + id) || byUid('key-' + id)
    assert.ok(row, id)
    if (ref.sell != null) assert.equal(row.data.sell, ref.sell, id)
    assert.ok(referencesFor(row).some(([, url]) => url.endsWith('/items/' + ref.page + '/')), id)
  }
  for (const id of Object.keys(centralDoors)) assert.ok(byUid('key-' + id), id)
  for (const id of Object.keys(containerSurvey)) assert.ok(byUid('item-' + id)?.data.survey, id)
  assert.equal(byUid('item-gold-skull').data.sell, 25000)
  assert.equal(byUid('item-electronic-sensors').data.sell, 400)
  assert.equal(byUid('item-defibrillator').data.otherRarity, 'Uncommon')
  assert.equal(keyPickup(byUid('key-black-keycard').data), undefined)
  for (const item of fieldGroups.item) {
    assert.ok(item.get?.trim() && item.use?.trim(), item.id)
    assert.doesNotMatch(item.get, /undefined|Check  containers/)
  }
})

test('unconfirmed doors link to the reports and keep their map targets separate', () => {
  const kitKey = byUid('key-police-station-key')
  const blackCard = byUid('key-black-keycard')
  for (const entry of [kitKey, blackCard]) {
    assert.deepEqual(entry.data.rooms, [])
    assert.equal(entry.grid, '')
  }
  assert.deepEqual(linkedRecords(kitKey.id).map(link => link.uid), ['item-recon-equipment-kit', 'key-police-station-armory'])
  assert.ok(linkedRecords(blackCard.id).some(link => link.uid === 'boss-the-chemist'))
  assert.match(blackCard.data.summary, /unverified/)
  const sites = referencesFor(kitKey).map(([, url]) => new URL(url).hostname)
  assert.ok(sites.includes('hajindmzkeys.com') && sites.includes('portalspin.com'))
})

test('lookup handles aliases, grid punctuation, unlocks, bosses, missions and tools', () => {
  for (const [query, uid] of [
    ['where do i find PCB?', 'item-printed-circuit-board'], ['how to get a defib', 'item-defibrillator'],
    ['level 56', 'item-printed-circuit-board'], ['NVGs', 'item-night-vision-goggles'], ['Semtex', 'item-sticky-grenade'],
    ['I-7', 'key-bank-branch-vault-access'], ['H5', 'key-x01-archive-closet'],
    ['X-01 vault 406', 'key-x01-deep-vault-406'], ['boathouse', 'key-boathouse-key'],
    ['Thermal Padding', 'trait-thermal-padding'], ['Blix', 'boss-lieutenant-blix'],
    ['traits', '/dmz/traits'], ['Filing cabinet', '/dmz/loot?map=hajin&container=Filing+Cabinet'],
    ['Admin Offices', '/dmz/x01?area=admin-offices#areas'],
    ['Shopping Hacks', '/dmz/intel/missions#run-shopping-hacks'], ['what to keep', '/dmz/upgrades'],
    ['where to loot', '/dmz/loot'], ['Grigori', '/dmz/items?view=resupply'],
  ]) assert.equal(searchField(query)[0]?.uid, uid, query)
  assert.deepEqual(searchField('   '), [])
  assert.ok(searchField('Blix', 'key').every(row => row.kind === 'key'))
  const bank = byUid('key-bank-branch-vault-access')
  const result = fieldRecord('key', bank.data, 'I-7')
  assert.equal(result.grid, 'I7')
  assert.match(result.subtitle, /Songdo Wharf/)
  const shared = new URL(recordPath(result, 'I-7'), 'https://example.org')
  assert.equal(orderedKeyRooms(bank.data, shared.searchParams.get('q'))[0].report, 'hanex-branch-vault-songdo-wharf')
})

test('a one-time item and a printer unlock remain different rewards', () => {
  assert.deepEqual(itemLevels['uav-fire-support'].map(g => [g.level, g.kind]), [[13,'reward'], [31,'recipe'], [65,'reward']])
  assert.deepEqual(itemLevels['rigid-synthetics'], [{ level: 6, qty: 2, kind: 'reward' }])
  assert.equal(itemLevels['large-backpack'][0].kind, 'disputed')
  for (const [id, levels] of Object.entries(itemLevels)) {
    assert.deepEqual(byUid('item-' + id).data.unlocks, levels)
    for (const grant of levels) assert.ok(dmzLevels.find(row => row.level === grant.level), id)
  }
})

test('printer links include all craftable materials, their costs and reverse links', () => {
  assert.equal(printerRecipes.filter(recipeCostSource).length, 6)
  for (const recipe of printerRecipes) {
    assert.ok(fieldGroups.item.some(item => item.recipe === recipe.id), recipe.id)
    for (const part of materialsOf(recipe)) {
      assert.equal(part.row.name, part.name)
      const use = recipesUsing(part.name).find(item => item.id === recipe.id)
      assert.equal(use.amount, part.amount)
      assert.equal(use.name, recipeName(recipe))
    }
  }
  assert.equal(byUid('item-rigid-synthetics').data.recipe, 'rigid-synthetics-recipe')
})

test('fixed traits link to their other choice and Prestige bonuses link to a base trait', () => {
  const traits = fieldGroups.trait
  assert.equal(traits.filter(r => r.kind !== 'prestige').length, 66)
  assert.equal(traits.filter(r => r.kind === 'prestige').length, 12)
  for (const trait of traits) {
    assert.ok(trait.effect && trait.sources.length, trait.id)
    if (trait.kind === 'major') {
      const pair = byUid('trait-' + trait.pair).data
      assert.equal(pair.pair, trait.id)
      assert.equal(pair.row, trait.row)
      assert.equal(pair.tree, trait.tree)
    }
    if (trait.kind === 'prestige') assert.ok(byUid('trait-' + trait.base), trait.id)
  }
})

test('boss filter, pickup leads and the six story routes resolve even with sparse Intel', () => {
  assert.equal(storyRuns.length, 6)
  for (const run of storyRuns) {
    assert.ok(run.gear && run.threat && run.reward && run.start.squares.length, run.id)
    assert.ok(hajinReport(run.start.id))
    assert.equal(byUid('key-' + run.key.id).data, run.key)
    for (const id of run.items) assert.ok(byUid('item-' + id), id)
  }
  for (const boss of fieldGroups.boss) {
    assert.ok(matchesBoss(boss, boss.name))
    for (const key of bossKeys(boss.id)) {
      assert.equal(keyBoss(key.id), boss.id)
      assert.ok(matchesBoss(boss, key.name), key.id)
    }
  }
})

test('pickup links and door links refer to distinct locations and goals', () => {
  const helicopter = byUid('key-helicopter-key')
  const leads = fieldGroups.key.flatMap(key => pickupLinks(key.id))
  assert.ok(leads.length >= 50)
  for (const { name, href } of leads) {
    assert.ok(name && !name.includes('undefined'))
    assert.match(href, /^\/dmz\/(?:hajin|x01|boss-board)/)
    if (href.startsWith('/dmz/boss-board#')) assert.equal(byUid(href.split('#')[1])?.kind, 'boss')
  }
  assert.equal(pickupLinks(helicopter.id)[0].href, '/dmz/hajin?pin=the-grid#map')
  assert.notEqual(helicopter.data.rooms[0].report, 'the-grid')
  assert.match(pickupLinks('counting-room-vault-key')[0].href, /story-start-silent-ledger/)
  assert.match(pickupLinks('reactor-02-control-room')[0].href, /commandant-office/)
  assert.deepEqual(pickupLinks('black-keycard'), [])
})

test('FOB totals advance one line at a time and retain missing prices as unknown', () => {
  assert.equal(upgradeLines.length, 9)
  assert.equal(upgradeTiers.length, 34)
  const all = upgradeRequirements({})
  assert.equal(all.knownCost, 4840000)
  assert.equal(all.unknownCosts, 7)
  assert.deepEqual(upgradeTiers.filter(t => t.cost === 0).map(t => t.id), ['vendor-1','mia-1','mia-2'])
  assert.equal(all.needs['rigid-synthetics'], 30)
  assert.equal(upgradeRequirements({}, true).missing.length, 9)
  assert.equal(upgradeRequirements({ stash: 1 }).needs['rigid-synthetics'], 20)
  assert.ok(upgradeRequirements({ stash: 1 }, true).missing.some(t => t.id === 'stash-2'))
  assert.equal(upgradeRecord('reactor-drc-locker').kind, 'key')
  for (const tier of upgradeTiers) for (const [id, qty] of Object.entries(tier.needs)) {
    assert.equal(upgradeRecord(id).id, id)
    assert.ok(qty > 0 && Number.isInteger(qty) && upgradesFor(id).includes(tier))
  }
  const tidy = normalizeLevels({ stash: -1, mia: '2', bank: 999, unknown: 3 })
  assert.equal(tidy.stash, 0)
  assert.equal(tidy.mia, 0)
  assert.equal(tidy.bank, 13)
  assert.ok(!('unknown' in tidy))
  const completed = Object.fromEntries(upgradeLines.map(line => [line.id, line.tiers.length]))
  assert.deepEqual(upgradeRequirements(completed), { needs: {}, knownCost: 0, unknownCosts: 0, missing: [] })
})

test('X01 exchanges have valid rewards and aggregate shared parts independently from upgrades', () => {
  assert.equal(trades.length, 6)
  assert.deepEqual(tradedRewards(['unknown', trades[0].uid, trades[0].uid]), [trades[0].uid])
  for (const trade of trades) {
    assert.ok(byUid(trade.uid))
    for (const id of Object.keys(trade.needs)) {
      assert.ok(byUid('item-' + id), id)
      assert.ok(tradesFor('item-' + id).includes(trade))
    }
  }
  assert.equal(remainingTrades([])['reactive-metals'], 18)
  assert.equal(remainingTrades([trades[0].uid])['reactive-metals'], 10)
  assert.deepEqual(remainingTrades(trades.map(t => t.uid)), {})
})
