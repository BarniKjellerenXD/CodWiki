import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import crypto from 'node:crypto'
import { hajinMap, hajinLayers, hajinPublisherMarkerCount, hajinPins, hajinPin, hajinReports, hajinRoutes, hajinThreatParts, threatMarkers, mapSources, routeStopLabel, threatLevels, toArt, squareOf, squareCentre, PRECISIONS, precisionOf, REPORT_SIDES, SIDE_STEPS } from '../shared/dmz-map.mjs'
import { anySource, videoUrl } from '../shared/dmz-sightings.mjs'
import { dmzIntel } from '../shared/dmz-intel.mjs'
import { dmzStations } from '../shared/dmz.mjs'

const search = JSON.parse(fs.readFileSync(new URL('../app/data/searchIndex.json', import.meta.url)))

const layers = new Set(hajinLayers.map(layer => layer.id))
const PLACES = new Set(['poi', 'fortress', 'area', 'compound'])
const intelIds = new Set(dmzIntel.map(entry => entry.id))

test('every marker lands on the art and in a grid square', () => {
  for (const pin of hajinPins) {
    assert.ok(layers.has(pin.layer), pin.id)
    const [u, v] = toArt(pin.at)
    assert.ok(u > 0 && u < hajinMap.width && v > 0 && v < hajinMap.height, `${pin.id} at ${u},${v}`)
    if (pin.review) {
      assert.equal(pin.square, pin.review.square, pin.id)
      assert.ok(Math.hypot(u - pin.review.art[0], v - pin.review.art[1]) < 0.5, pin.id)
    } else assert.equal(pin.square, squareOf(pin.at), pin.id)
    assert.match(pin.square, /^[A-J][1-9]$/, pin.id)
  }
  // The grid starts on the art; the art is cropped partway through row 9.
  const { left, top, cell, columns } = hajinMap.grid
  const [u0, v0] = toArt([left, top]), [u1] = toArt([left + columns.length * cell, top])
  assert.ok(u0 >= 0 && v0 >= 0 && u1 <= hajinMap.width)
  assert.equal(squareOf(squareCentre('D7')), 'D7')
})

test('the grid matches squares read in game', () => {
  const near = (layer, place) => hajinPins.filter(pin => pin.layer === layer && pin.near === place).map(pin => pin.square)
  const anyIn = (layer, square) => hajinPins.some(pin => pin.layer === layer && pin.square === square)
  // The official example, then squares from in-game screenshots and key cards.
  assert.equal(hajinPin('imjin-farmland').square, 'D7')
  assert.ok(near('police', 'nurigo-mall').includes('H5'))
  assert.ok(near('police', 'wolves-stadium').includes('G7'))
  assert.ok(anyIn('fire', 'C2'), 'Hanrim fire station')
  assert.ok(near('lt-tower', 'tong-il-village').includes('D3'))
  assert.equal(hajinPin('fortress-heavenly-luck-casino').square, 'F4')
  assert.equal(hajinPin('fortress-re-education-center').square, 'B7')
})

test('official marker counts', () => {
  const count = layer => hajinPins.filter(pin => pin.layer === layer && pin.review?.kind !== 'reported').length
  assert.deepEqual(
    ['poi', 'fortress', 'area', 'compound', 'police', 'clinic', 'fire', 'gas', 'marine-gas', 'ammo', 'uav', 'lt-tower'].map(count),
    [13, 7, 22, 6, 5, 7, 6, 18, 6, 28, 14, 5],
  )
  // The Deploy station quotes these numbers.
  const facts = dmzStations.find(station => station.id === 'deploy').facts.join(' ')
  assert.match(facts, new RegExp(`\\b${count('poi')} major locations`))
  assert.match(facts, new RegExp(`\\b${hajinPublisherMarkerCount} publisher markers`))
  assert.match(facts, new RegExp(`\\b${hajinReports.length} reported sites`))
})

test('major locations carry the Deep Dive threat ratings', () => {
  for (const pin of hajinPins.filter(pin => pin.layer === 'poi')) {
    assert.ok(pin.parts?.length, pin.id)
    for (const [, level] of pin.parts) assert.ok(threatLevels.includes(level), `${pin.id}: ${level}`)
    const peak = Math.max(...pin.parts.map(([, level]) => threatLevels.indexOf(level)))
    assert.equal(pin.threat, threatLevels[peak], pin.id)
  }
  for (const pin of hajinPins) {
    if (pin.parent) assert.ok(hajinPin(pin.parent), `${pin.id} parent ${pin.parent}`)
    if (pin.same) assert.equal(hajinPin(pin.same)?.name, pin.name, pin.id)
    if (pin.near) assert.ok(PLACES.has(hajinPin(pin.near)?.layer), `${pin.id} near ${pin.near}`)
    for (const id of pin.intel || []) assert.ok(intelIds.has(id), `${pin.id} intel ${id}`)
  }
})

test('the threat view lists every rated part, drawn at its own label or marked unmapped', () => {
  for (const poi of hajinPins.filter(pin => pin.layer === 'poi')) {
    const parts = hajinThreatParts.filter(part => part.poi === poi.id)
    assert.deepEqual(parts.map(part => [part.name, part.level]), poi.parts, poi.id)
    for (const part of parts) {
      if (!part.pin) { assert.equal(part.at, null, part.id); continue }
      const place = hajinPin(part.pin)
      assert.deepEqual(part.at, place.at, part.id)
      assert.ok(place.id === poi.id || place.parent === poi.id, `${part.id} lies outside ${poi.id}`)
    }
  }
})

test('AI markers summarize only enabled ratings and never invent a subarea position', () => {
  const overview = threatMarkers()
  assert.equal(overview.size, 13)
  for (const [id, rating] of overview) {
    assert.equal(hajinPin(id).layer, 'poi')
    assert.deepEqual(rating, { level: hajinPin(id).threat, major: true })
  }
  assert.equal(threatMarkers([]).size, 0)
  assert.deepEqual([...threatMarkers(['Extreme'], true).keys()].sort(), ['area-air-base-bunker', 'area-nenshin-tech-complex', 'chang-san-air-base', 'the-grid'])
  assert.equal(threatMarkers(['Low']).get('cheongun-village').level, 'Low')
  assert.deepEqual(threatMarkers(undefined, true).get('fortress-heavenly-luck-casino'), { level: 'High', major: false })
  assert.deepEqual(hajinThreatParts.filter(part => !part.pin).map(part => part.name),
    ['Jeong Loading Dock', 'Russian Border'])
})

test('surveyed local threat markers preserve the precision and links of their landmark records', () => {
  for (const [id, square, precision, level] of [
    ['area-the-fortress-prison-yard', 'B3', 'near', 'High'],
    ['area-air-base-bunker', 'B6', 'near', 'Extreme'],
    ['area-south-korean-border-zone', 'I5', 'near', 'Medium'],
    ['area-nenshin-tech-complex', 'G6', 'building', 'Extreme'],
    ['area-minsok-art-school', 'G7', 'building', 'Critical'],
    ['area-theatre', 'G7', 'building', 'Medium'],
    ['area-jinseo-park-towers', 'H8', 'near', 'Medium'],
  ]) {
    const pin = hajinPin(id)
    const record = hajinReports.find(report => report.namedArea === id)
    assert.equal(record.id, pin.sourceReport)
    assert.deepEqual(pin.at, record.at)
    assert.equal(pin.square, square)
    assert.equal(pin.precision, precision)
    assert.ok(pin.review.sources.every(source => mapSources[source]?.url))
    assert.deepEqual(threatMarkers([level], true).get(id), { level, major: false })
    assert.ok(!threatMarkers([level]).has(id))
  }
  const complex = hajinPin('area-nenshin-tech-complex')
  for (const id of ['nenshin-it-room', 'rozes-highrise-armory', 'netshin-security-office', 'jang-ui-nenshin-tech-complex']) {
    const record = hajinReports.find(report => report.id === id)
    assert.equal(record.anchor, complex.id)
    assert.deepEqual(record.at, complex.at)
  }
})

test('pins, reports and routes share one id space without clashes', () => {
  const ids = [...hajinPins.map(pin => pin.id), ...hajinReports.map(report => report.id), ...hajinRoutes.map(route => route.id)]
  assert.equal(new Set(ids).size, ids.length)
  for (const id of ids) assert.match(id, /^[a-z0-9]+(-[a-z0-9]+)*$/, id)
})

test('reported sites name a real place or a square, and real sources', () => {
  for (const report of hajinReports) {
    assert.ok(layers.has(report.type) && hajinLayers.find(layer => layer.id === report.type).group === 'Reported', report.id)
    assert.ok(report.name && report.where, report.id)
    if (report.anchor) {
      assert.ok(PLACES.has(hajinPin(report.anchor)?.layer), `${report.id} anchor ${report.anchor}`)
      assert.ok(hajinPin(report.anchor).reports.includes(report.id), report.id)
    } else assert.ok(report.squares?.length, `${report.id} has no place and no square`)
    for (const square of report.squares || []) assert.match(square, report.type === 'x01' ? /^B0$/ : /^[A-J][1-9]$/, report.id)
    if (report.threat) assert.ok(threatLevels.includes(report.threat), report.id)
    if (report.intel) assert.ok(intelIds.has(report.intel), `${report.id} intel ${report.intel}`)
    assert.ok(report.sources.length, report.id)
    for (const id of report.sources) assert.ok(mapSources[id]?.url, `${report.id} source ${id}`)
  }
})

test('report confidence follows the Intel rules', () => {
  const host = url => new URL(url).hostname.replace(/^www\./, '')
  for (const report of hajinReports) {
    const sources = report.sources.map(id => mapSources[id])
    const independent = new Set(sources.map(source => ['reddit', 'forum', 'video'].includes(source.type) ? source.url : host(source.url)))
    const expected = sources.some(source => source.type === 'official') ? 'official' : independent.size >= 2 ? 'confirmed' : 'reported'
    assert.equal(report.confidence, expected, report.id)
    for (const id of report.context || []) assert.ok(mapSources[id]?.url && !report.sources.includes(id), `${report.id} context ${id}`)
    // Notes add detail; the confidence label covers how sure the sources are.
    if (report.note) assert.doesNotMatch(report.note, /^(Reported, unconfirmed|Single source|Community-reported)/, report.id)
  }
})

test('every layer has something to show', () => {
  for (const layer of hajinLayers) {
    const size = layer.group === 'Routes' ? hajinRoutes.length : layer.group === 'Reported' ? hajinReports.filter(report => report.type === layer.id).length : hajinPins.filter(pin => pin.layer === layer.id).length
    assert.ok(size > 0, layer.id)
    assert.ok(layer.label && layer.one && layer.desc, layer.id)
  }
})

test('routes run on the art through their stops in order', () => {
  assert.ok(hajinRoutes.length)
  const along = (path, at) => path.findIndex(point => point[0] === at[0] && point[1] === at[1])
  for (const route of hajinRoutes) {
    assert.ok(route.name && route.summary && route.traced, route.id)
    assert.ok(route.path.length >= route.stops.length && route.stops.length >= 2, route.id)
    for (const at of route.path) {
      const [u, v] = toArt(at)
      assert.ok(u > 0 && u < hajinMap.width && v > 0 && v < hajinMap.height, `${route.id} at ${at}`)
      assert.ok(squareOf(at), `${route.id} at ${at} is off the grid`)
    }
    // Every stop is a point on the path, the first and last at its ends, and the path meets them in order.
    let last = -1
    for (const stop of route.stops) {
      const index = along(route.path, stop.at)
      assert.ok(index > last, `${route.id} stop ${stop.n} is off the path or out of order`)
      last = index
    }
    assert.deepEqual(route.path[0], route.stops[0].at, route.id)
    assert.deepEqual(route.path.at(-1), route.stops.at(-1).at, route.id)
    route.stops.forEach((stop, index) => {
      assert.equal(stop.n, index + 1, route.id)
      assert.equal(stop.square, squareOf(stop.at), `${route.id} stop ${stop.n}`)
      assert.ok(PLACES.has(hajinPin(stop.place)?.layer) && !hajinPin(stop.place).same, `${route.id} stop ${stop.n} place ${stop.place}`)
      // A stop names the nearest place, and says which side of it when it is not at it.
      const off = Math.hypot(stop.at[0] - hajinPin(stop.place).at[0], stop.at[1] - hajinPin(stop.place).at[1])
      assert.equal(!!stop.dir, off > 100, `${route.id} stop ${stop.n}`)
      assert.match(routeStopLabel(stop), stop.dir ? new RegExp(`^[A-Z][a-z-]+ of ${hajinPin(stop.place).name}$`) : new RegExp(`^${hajinPin(stop.place).name}$`))
    })
    assert.deepEqual(route.squares, [...new Set(route.stops.map(stop => stop.square))], route.id)
  }
})

test('routes cite their video and follow the confidence rules', () => {
  for (const route of hajinRoutes) {
    assert.ok(route.sources.length, route.id)
    for (const id of route.sources) assert.ok(mapSources[id]?.url, `${route.id} source ${id}`)
    const independent = new Set(route.sources.map(id => mapSources[id].url))
    assert.equal(route.confidence, route.sources.some(id => mapSources[id].type === 'official') ? 'official' : independent.size >= 2 ? 'confirmed' : 'reported', route.id)
    for (const video of route.videos || []) {
      assert.ok(route.sources.includes(video.id), `${route.id} video ${video.id}`)
      assert.match(videoUrl(video.id, video.at), /^https:\/\/www\.youtube\.com\/watch\?v=/, `${route.id} video ${video.id}`)
      assert.ok(anySource(video.id)?.label && video.why, `${route.id} video ${video.id}`)
    }
  }
  // The first route was traced from a player's marked-up screenshots of this run.
  const delta = hajinRoutes.find(route => route.id === 'route-delta-to-dbn')
  assert.deepEqual(delta.stops.filter(stop => !stop.dir).map(stop => stop.place).filter(place => hajinPin(place).layer === 'compound'), ['compound-delta', 'compound-echo', 'compound-bravo', 'compound-alpha', 'compound-charlie'])
  assert.equal(delta.stops.at(-1).place, 'dbn-headquarters')
  assert.equal(routeStopLabel(delta.stops.at(-1)), 'North-west of DBN Headquarters')
  assert.deepEqual(hajinPin(delta.destination).review.art, [819, 735])
})

test('the Tac-Map art is the credited, reviewed file', () => {
  const assets = JSON.parse(fs.readFileSync(new URL('../docs/mw4-dmz-assets.json', import.meta.url)))
  const entry = assets.find(asset => asset.path === hajinMap.image)
  assert.ok(entry?.credit && entry.page && entry.reviewed)
  const file = fs.readFileSync(new URL(`../public${hajinMap.image}`, import.meta.url))
  assert.equal(crypto.createHash('sha256').update(file).digest('hex'), entry.sha256)
  for (const source of hajinMap.sources) assert.match(source.url, /^https:\/\/www\.callofduty\.com\//)
})

test('site search opens each named place and route on the Tac-Map', () => {
  for (const pin of [...hajinPins.filter(pin => PLACES.has(pin.layer) && !pin.same), ...hajinRoutes]) {
    const entry = search.find(item => item.route === `/dmz/hajin?pin=${pin.id}#map`)
    assert.equal(entry?.name, pin.name, pin.id)
  }
})

test('every reported site gets a drawn spot on the art, as precise as its sources allow', () => {
  const ids = new Set(PRECISIONS.map(item => item.id))
  for (const report of hajinReports) {
    assert.ok(ids.has(report.precision), `${report.id} precision ${report.precision}`)
    const [u, v] = toArt(report.at)
    assert.ok(u > 0 && u < hajinMap.width && v > 0 && v < hajinMap.height, `${report.id} at ${report.at}`)
    if (report.type === 'x01' || report.below === 'X01') {
      assert.equal(report.square, 'B0', report.id)
      assert.equal(squareOf(report.at), 'B0', report.id)
      assert.equal(report.precision, 'near', report.id)
      continue
    }
    const service = report.service && hajinPin(report.service)
    const bank = report.bank && hajinPin(report.bank)
    const building = report.precision === 'building' && hajinPin(report.from)
    assert.equal(report.square, report.placement?.square || (building?.precision === 'building' && building.square) || squareOf(report.at), report.id)
    if (report.placement) {
      assert.ok(hajinPin(report.anchor) && report.sources.length && report.precision === report.placement.precision, report.id)
      assert.ok(Math.hypot(u - report.placement.art[0], v - report.placement.art[1]) < 0.5, report.id)
      continue
    }
    if (report.service) {
      assert.ok(service && !PLACES.has(service.layer), `${report.id} service ${report.service}`)
      // The building sits in or beside the place the report names.
      assert.ok(!report.anchor || service.near === report.anchor || hajinPin(service.near)?.parent === report.anchor || hajinPin(report.anchor).parent === service.near || Math.hypot(service.at[0] - hajinPin(report.anchor).at[0], service.at[1] - hajinPin(report.anchor).at[1]) < 400, `${report.id}: ${report.service} is far from ${report.anchor}`)
    }
    const base = service || (bank?.layer === 'bank' ? bank : hajinPin(report.anchor || ''))
    const off = base ? Math.hypot(report.at[0] - base.at[0], report.at[1] - base.at[1]) : 0
    if (report.side) assert.ok(REPORT_SIDES.includes(report.side) && (!report.dist || report.dist in SIDE_STEPS), report.id)
    if (report.dist) assert.ok(report.side, `${report.id} has a distance and no side`)
    // A side moves the pin by its distance, or less when that would leave every square sources give;
    // one within the building keeps the building's precision.
    if (report.side && report.precision === 'near' && report.squares?.length) assert.ok(report.squares.includes(report.square), `${report.id} is drawn outside its sourced squares`)
    if (report.side) assert.ok(Math.abs(off - SIDE_STEPS[report.dist || 'short']) < 1 || (report.precision === 'near' && report.squares?.includes(report.square) && off < SIDE_STEPS.long + hajinMap.grid.cell), report.id)
    if (report.side && report.dist !== 'same-building') assert.equal(report.precision, 'near', report.id)
    else if (service) assert.deepEqual([report.precision, off], ['building', 0], report.id)
    else if (!report.anchor || report.gridOnly) {
      assert.equal(report.precision, 'square', report.id)
      assert.deepEqual(report.at, squareCentre(report.squares[0]).map(Math.round), report.id)
    }
    else if (bank) assert.deepEqual([report.precision, off], ['building', 0], report.id)
    else if (['fortress', 'compound'].includes(hajinPin(report.anchor).layer) || hajinPin(report.anchor).precision === 'building') assert.deepEqual([report.precision, off < 30], ['building', true], report.id)
    else {
      assert.equal(report.precision, 'place', report.id)
      // A place pin moves only into a square that sources give, next to the place's own.
      if (report.square !== hajinPin(report.anchor).square) assert.equal(report.square, report.squares?.[0], report.id)
    }
  }
  assert.ok(precisionOf('building').label && PRECISIONS.every(item => item.desc))
})

test('reported text reads as written for players', () => {
  const SELLER = /skycoach|timesaver|upblazed|playerauctions|gameboost|boostingfactory|lfcarry|overgear|epiccarry/i
  for (const report of hajinReports) {
    for (const field of ['where', 'note']) {
      const text = report[field] || ''
      assert.ok(!text.includes('…'), `${report.id} ${field} stops mid-sentence`)
      assert.doesNotMatch(text, SELLER, `${report.id} ${field} names a seller`)
      // No editor directives, first-person research voice or raw ids.
      assert.doesNotMatch(text, /\b(Do not (plot|publish)|I found|our (earlier|existing|Intel)|check in game)\b/i, `${report.id} ${field}`)
      assert.doesNotMatch(text, /\b[a-z0-9]+(-[a-z0-9]+){3,}\b/, `${report.id} ${field} carries a raw id`)
    }
    for (const id of [...report.sources, ...(report.context || [])]) assert.doesNotMatch(mapSources[id].url, SELLER, `${report.id} cites a seller`)
    // A fortress or compound pin claims the site is inside it; the words must not put it outside.
    if (report.precision === 'building' && !report.bank) assert.doesNotMatch(report.where, new RegExp(`\\b(${REPORT_SIDES.join('|')}) of ${hajinPin(report.anchor).name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i'), report.id)
  }
})

test('Story starts identify a deployment square without claiming a spawn coordinate', () => {
  const starts = hajinReports.filter(r => r.type === 'infil')
  assert.deepEqual(starts.map(r => r.square).sort(), ['B7', 'F5', 'G5', 'G6', 'H5', 'H6'])
  for (const start of starts) {
    assert.equal(start.precision, 'square')
    assert.deepEqual(start.at, squareCentre(start.square).map(Math.round))
    assert.equal(start.confidence, 'reported')
    assert.ok(start.sources.includes('start-survey'))
  }
})
