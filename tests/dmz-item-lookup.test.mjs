import test from 'node:test'
import assert from 'node:assert/strict'
import { dmzKeys, filterKeys, keyPickup, keyPickupEvidence, orderedKeyRooms } from '../shared/dmz-keys.mjs'
import { dmzLookupItems, itemMapSpots, searchLookupItems } from '../shared/dmz-item-lookup.mjs'
import { hajinLayers, hajinPin, hajinReport } from '../shared/dmz-map.mjs'
import { anySource } from '../shared/dmz-sightings.mjs'

test('key lookup puts exact names and room aliases ahead of incidental mentions', () => {
  for (const [query, id] of [
    ['Counting Room Vault key', 'counting-room-vault-key'],
    ['Nenshin IT', 'nenshin-it-room'],
    ['Rail Depot Storage', 'train-depot-storageroom'],
    ['KNRP Reactor 01', 'knrp-reactor-01'],
    ['Executive Room Keycard', 'x01-executive-room'],
    ['Maintenance keycard', 'x01-maintenance-room'],
    ['Executive Access', 'x01-executive-room'],
    ['Maintenance Access', 'x01-maintenance-room'],
    ['Engineering Access', 'x01-small-test-chamber'],
    ['Audit Officer Access', 'x01-audit-room'],
    ['X01 Vault Access Keycard', 'x01-deep-vault-301'],
  ]) assert.equal(filterKeys(dmzKeys, { query })[0]?.id, id)
  assert.match(keyPickup(dmzKeys.find(key => key.id === 'counting-room-vault-key')), /Silent Ledger/)
  assert.equal(keyPickup(dmzKeys.find(key => key.id === 'black-keycard')), undefined)
})

test('multi-location door results open the match, not the first room in the database', () => {
  const bank = dmzKeys.find(key => key.id === 'bank-branch-vault-access')
  assert.ok(filterKeys(dmzKeys, { query: 'Songdo Wharf' }).includes(bank))
  assert.equal(orderedKeyRooms(bank, 'Bank Branch Vault Access Songdo Wharf')[0].report, 'hanex-branch-vault-songdo-wharf')
  assert.equal(orderedKeyRooms(bank, 'I-7')[0].report, 'hanex-branch-vault-songdo-wharf')
  const fire = dmzKeys.find(key => key.id === 'fire-station-storage')
  assert.equal(orderedKeyRooms(fire, '', 'nurigo-east')[0].report, 'fire-station-storage-nurigo-east')
  assert.equal(orderedKeyRooms(fire, 'Fire Station Storage NuriGO East')[0].report, 'fire-station-storage-nurigo-east')
})

test('item lookup supports names, partial names, aliases and reported loot locations', () => {
  const exact = searchLookupItems('Rigid Synthetics')[0].item
  assert.match(exact.get, /civilian duffel/i)
  assert.match(exact.use, /Stash Item Capacity/)
  assert.equal(itemMapSpots(exact)[0].href, '/dmz/hajin?pin=imjin-farmland#map')
  assert.equal(searchLookupItems('Rigid Syn')[0].item.id, exact.id)
  assert.equal(searchLookupItems('PCB', { materials: true })[0].item.id, 'printed-circuit-board')
  assert.equal(searchLookupItems('Med Kit')[0].item.id, 'medkit')
  assert.equal(searchLookupItems('GOLD SKULL')[0].item.id, 'gold-skull')
  assert.match(searchLookupItems('Large Backpack')[0].item.get, /^DMZ level 34/)
  assert.ok(!dmzLookupItems.some(item => item.id === 'staff-emergency-exfil-keycard'))
  assert.match(searchLookupItems('Defibrillator')[0].item.use, /revives a downed squadmate/)
  assert.match(searchLookupItems('Armor Box')[0].item.use, /armor plates/)
  const local = searchLookupItems('DBN Headquarters').find(({ item }) => item.id === exact.id).item
  assert.equal(itemMapSpots(local, 'DBN Headquarters')[0].href, '/dmz/hajin?pin=dbn-headquarters#map')
})

test('material spots resolve the Bubun Yard alias and the clinic matched by query', () => {
  for (const query of ['Bubun Yard', 'Buban Yard']) {
    const found = searchLookupItems(query, { materials: true })
    assert.deepEqual(found.map(({ item }) => item.id), ['alloyed-plating', 'structural-alloy'])
    for (const { item } of found) assert.equal(itemMapSpots(item, query)[0].href, '/dmz/hajin?pin=bubun-yard#map')
  }
  const query = 'Chemicals Daesong Ridge'
  const [{ item }] = searchLookupItems(query, { materials: true })
  assert.equal(item.id, 'chemicals')
  assert.equal(itemMapSpots(item, query)[0].href, '/dmz/hajin?pin=clinic-e7#map')
})

test('lookup records preserve real source IDs and do not point to nonexistent Hajin layers', () => {
  assert.equal(new Set(dmzLookupItems.map(item => item.id)).size, dmzLookupItems.length)
  for (const item of dmzLookupItems) {
    assert.ok(item.sources.length, item.id)
    for (const source of item.sources) assert.ok(anySource(source), source)
    for (const { href } of itemMapSpots(item)) {
      const url = new URL(href, 'https://local.test')
      if (url.pathname !== '/dmz/hajin') continue
      const pin = url.searchParams.get('pin')
      const layer = url.searchParams.get('layer')
      assert.ok(pin ? hajinPin(pin) || hajinReport(pin) : hajinLayers.some(option => option.id === layer), href)
    }
  }
  for (const sources of Object.values(keyPickupEvidence)) for (const id of sources) assert.ok(anySource(id), id)
})

test('material aliases and parent districts still lead to the more specific named areas', () => {
  for (const [query, id] of [
    ['Nenshin Comms Module', 'area-nenshin-tech-complex'],
    ['The Grid Comms Module', 'area-nenshin-tech-complex'],
    ['Changsan Air Base PCB', 'area-air-base-bunker'],
    ['Prison Yard Nitro', 'area-the-fortress-prison-yard'],
  ]) {
    const [{ item }] = searchLookupItems(query)
    assert.equal(itemMapSpots(item, query)[0].href, '/dmz/hajin?pin=' + id + '#map')
  }
  assert.match(itemMapSpots(searchLookupItems('Argonaut Armor')[0].item)[0].href, /site=vault-argonaut/)
  assert.deepEqual(filterKeys(dmzKeys, { query: 'vault entrance' }).map(k => k.id).sort(),
    [106, 301, 406].map(n => 'x01-deep-vault-' + n))
})
