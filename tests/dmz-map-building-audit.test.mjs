import test from 'node:test'
import assert from 'node:assert/strict'
import { hajinMap, hajinPin, hajinPins, hajinReport, mapSources, pinHasLayer, resolvePinId, squareOf, toArt } from '../shared/dmz-map.mjs'
import { distinctBankMarkers, hajinBankBranches, hajinBuildingSources, reviewedFireStations } from '../shared/dmz-map-buildings.mjs'
import { searchMap } from '../shared/dmz-map-view.mjs'

test('clinic pins sit on the surveyed building footprints and keep their links', () => {
  const clinics = hajinPins.filter(pin => pin.layer === 'clinic')
  assert.equal(clinics.length, 9)
  assert.deepEqual(
    ['clinic-c4', 'clinic-f4', 'clinic-f7', 'clinic-b7', 'clinic-h5'].map(id => toArt(hajinPin(resolvePinId(id)).at).map(Math.round)),
    [[370, 517], [628, 538], [696, 857], [218, 829], [863, 640]],
  )
  assert.ok(clinics.every(pin => pin.precision === 'building' && pin.review.sources.every(id => mapSources[id]?.url)))
  assert.ok(searchMap('Pyonghwa clinic').items.some(({ id }) => id === 'clinic-c4'))
  const chemicalStorage = hajinReport('chemical-storage-chang-san-clinic')
  assert.equal(chemicalStorage.precision, 'building')
  assert.deepEqual(chemicalStorage.at, hajinPin('clinic-b5').at)
})

test('gameplay approaches leave clinic pins at the buildings', () => {
  for (const [id, pixels, evidence] of [
    ['clinic-b5', [198, 631], 'arekkz-airbase-clinic'],
    ['clinic-e7', [534, 808], 'troublechute-daesong-clinic'],
  ]) {
    const clinic = hajinPin(resolvePinId(id))
    assert.deepEqual(toArt(clinic.at).map(Math.round), pixels)
    assert.equal(clinic.precision, 'building')
    assert.match(clinic.note, /window/)
    assert.ok(clinic.review.sources.includes(evidence))
  }
  for (const [loot, clinic] of [
    ['chemical-storage-cheongun-clinic', 'clinic-f4'],
    ['chemical-storage-daesong-clinic', 'clinic-e7'],
  ]) assert.deepEqual(hajinReport(loot).at, hajinPin(clinic).at)
  assert.equal(hajinReport('chemical-storage-outskirts-pharmacy').precision, 'near')
})

test('Bubun Yard is an approximate named area and accepts the alternate spelling', () => {
  const yard = hajinPin('bubun-yard')
  assert.equal(yard.square, 'A4')
  assert.equal(yard.precision, 'near')
  assert.deepEqual(toArt(yard.at).map(Math.round), [102, 519])
  assert.ok(yard.review.sources.every(id => mapSources[id]?.url))
  assert.equal(searchMap('Buban Yard').items[0].id, yard.id)
})

test('the rotating riverside exfil stays distinct from the other south Hajin exits', () => {
  const riverside = hajinReport('exfil-hajin-river-heights-riverside')
  assert.equal(riverside.square, 'F8')
  assert.equal(riverside.precision, 'near')
  assert.deepEqual(toArt(riverside.at).map(Math.round), [704, 975])
  for (const id of ['exfil-hajin-river-heights-roundabout', 'exfil-wolves-stadium-south-west-f8']) {
    assert.notDeepEqual(riverside.at, hajinReport(resolvePinId(id)).at)
  }
})

test('Deadtown UAV and registered service landmarks remain distinct', () => {
  const fixed = hajinPin('uav-c7')
  assert.equal(fixed.square, 'C7')
  assert.deepEqual(toArt(fixed.at).map(Math.round), [292, 838])
  assert.notDeepEqual(fixed.at, hajinPin('uav-b6').at)
  const armory = hajinReport('police-station-armory-pyonghwa-village')
  assert.deepEqual(toArt(hajinPin('police-c4').at).map(Math.round), [344, 546])
  assert.equal(armory.square, 'C5')
  assert.deepEqual(armory.at, hajinPin('police-c4').at)
})

test('six reviewed fire stations retain the published IDs and gameplay squares', () => {
  assert.deepEqual(hajinPins.filter(pin => pin.layer === 'fire').map(pin => pin.id).sort(), Object.keys(reviewedFireStations).sort())
  for (const [id, evidence] of Object.entries(reviewedFireStations)) {
    const pin = hajinPin(id)
    assert.equal(resolvePinId(id), id)
    assert.equal(pin.square, evidence.square)
    assert.equal(pin.review.kind, 'repositioned')
    assert.ok(pin.review.sources.every(id => hajinBuildingSources[id]?.url))
  }
  // The hand-drawn site grid and the game line disagree slightly at this roof.
  const cheongun = hajinPin('fire-e4')
  assert.equal(squareOf(cheongun.at), 'F4')
  assert.equal(hajinReport('fire-station-storage-cheongun-village').square, 'E4')
  assert.equal(hajinReport('fire-station-storage-southern-imjin-farmland').from, 'fire-d8')
  assert.equal(hajinReport('fire-station-storage-nurigo-east').from, 'fire-h6')
})

test('B0 search opens the existing elevator pin and links underground reports to that access point', () => {
  const elevator = hajinReport('x01-elevator-entrance')
  assert.equal(elevator.square, 'B0')
  assert.equal(squareOf(elevator.at), 'B0')
  assert.equal(elevator.tier, 'approx')
  assert.ok(searchMap('b-0').sourced.includes(elevator))
  const captain = hajinReport('the-captain-x01')
  assert.deepEqual(captain.at, elevator.at)
  assert.equal(captain.below, 'X01')
})

test('the bank filter surfaces five distinct branches and the existing HQ', () => {
  const banks = hajinPins.filter(pin => pinHasLayer(pin, 'bank'))
  assert.equal(banks.length, 6)
  assert.equal(banks.find(pin => pin.id === 'hanex-bank').layer, 'area')
  assert.deepEqual(banks.filter(pin => pin.layer === 'bank').map(pin => pin.square).sort(), ['F4', 'G6', 'G7', 'G8', 'I7'])
  const stationSearch = searchMap('branch north wolves').items
  assert.ok(stationSearch.some(row => row.id === 'bank-wolves-stadium-north'))
  for (const [id, data] of Object.entries(hajinBankBranches)) {
    const pin = hajinPin(id)
    assert.ok(toArt(pin.at).every((axis, i) => axis > 0 && axis < [hajinMap.width, hajinMap.height][i]))
    assert.equal(pin.review.kind, 'reported')
    assert.ok(data.sources.length >= 2)
    for (const vaultId of data.vaults) {
      const vault = hajinReport(resolvePinId(vaultId))
      assert.equal(vault.id, vaultId)
      assert.equal(vault.bank, id)
      assert.deepEqual(vault.at, pin.at)
      assert.equal(vault.precision, 'building')
      assert.deepEqual(vault.squares, [pin.square])
    }
  }
})
test('overlapping bank and vault records do not produce stacked default markers', () => {
  const rows = [
    hajinReport('hanex-branch-vault-wolves-stadium'),
    hajinReport('hanex-branch-bank-vault-wolves-stadium'),
    hajinReport('hanex-branch-vault-songdo-wharf'),
  ]
  assert.equal(distinctBankMarkers(rows).length, 2)
  assert.equal(distinctBankMarkers(rows, { banksVisible: true }).length, 0)
  assert.deepEqual(distinctBankMarkers(rows, { banksVisible: true, selected: rows[1].id }), [rows[1]])
})
