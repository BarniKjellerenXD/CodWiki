<script setup lang="ts">
import * as L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { ArrowDown } from '@lucide/vue'
import { hajinMap, hajinLayers, hajinLayer, layerShort, hajinPins, hajinReports, hajinRoutes, hajinThreatParts, threatMarkers, threatLevels, toArt, squareOf, squareCentre, HAJIN_MAP_CHECKED, MAP_SECTIONS, QUICK_FINDS, resolvePinId, pinHasLayer } from '#shared/dmz-map.mjs'
import { hajinMapLocation } from '#shared/dmz.mjs'
import { distinctBankMarkers, hajinBuildingSources } from '#shared/dmz-map-buildings.mjs'
import { siteLabel, reportArea, tierCounts, pxPerUnit, groupSites, fanOffsets, searchMap, listGroups, readPrefs, prefsToSave, TACMAP_PREFS } from '#shared/dmz-map-view.mjs'
import { keyOfReport } from '#shared/dmz-keys.mjs'
import { compactGroups, nearestGroup } from '#shared/dmz-marker-layout.mjs'
import { nearestFirst, positionSymbols } from './tacmap/position'
import DmzMapChooser from './DmzMapChooser.vue'
import { svg, layerColor } from './tacmap/glyphs'

// The Hajin Tac-Map. Official markers sit where Activision's map puts them.
// Every reported site is drawn at its own derived spot as a tag: solid when it
// is in a building the official map marks, dashed when the spot is rough or
// stands for a whole place. Sites that would overlap share a numbered marker
// with a list and a zoom action. ?pin= selects a place, service, report or route;
// ?layer= focuses a layer. ?view=threat adds named AI ratings. Both URLs work
// in the inline guide and the separate map tab.
interface Pin { precision?: string, note?: string, id: string, layer: string, name: string, at: [number, number], square: string, threat?: string, parts?: [string, string][], parent?: string, desc?: string, same?: string, near?: string, reports?: string[], intel?: string[], review?: { kind: string, sources: string[] } }
interface Report { id: string, type: string, name: string, anchor: string | null, where: string, squares?: string[], threat?: string, note?: string, confidence: string, sources: string[], intel?: string, at: [number, number], precision: string, tier: string, from?: string, top: string, square: string, moves?: boolean, squaresDisagree?: boolean, access?: object, gridOnly?: boolean, bank?: string, namedArea?: string }
interface RouteStop { n: number, at: [number, number], square: string, place: string, dir?: string }
type MapRoute = (typeof hajinRoutes)[number]
interface ThreatPart { id: string, name: string, level: string, poi: string, pin: string | null, at: [number, number] | null }
interface Group { shared?: boolean, key: string, top: string, anchor: [number, number], anchorPin?: string, members: string[] }
type Row = { kind: 'pin', id: string, pin: Pin } | { kind: 'report', id: string, report: Report } | { kind: 'route', id: string, route: MapRoute }

const pins = hajinPins as Pin[]
const reports = hajinReports as Report[]
const routes = hajinRoutes
const pinIndex = new Map(pins.map(pin => [pin.id, pin]))
const reportIndex = new Map(reports.map(report => [report.id, report]))
const routeIndex = new Map(routes.map(item => [item.id, item]))
const PLACES = ['poi', 'fortress', 'area', 'compound']
const W = hajinMap.width, H = hajinMap.height
const threatParts = hajinThreatParts as ThreatPart[]
const allLayerIds = hajinLayers.map(layer => layer.id)
const isReportedLayer = (id: string) => hajinLayer(id)?.group === 'Reported'
const threatClass = (level?: string) => level ? level.toLowerCase() : undefined
const placeName = (id?: string) => (id && pinIndex.get(id)?.name) || ''
const reportLabel = (type: string) => hajinLayer(type)?.one || type
const tiers = tierCounts()
const majors = pins.filter(pin => pin.layer === 'poi')

const { workspace = false } = defineProps<{ workspace?: boolean }>()
const openDmzMenu = inject<() => void>('openDmzMenu')!
const route = useRoute()
const router = useRouter()
const workspaceLocation = computed(() => hajinMapLocation(route.query, { workspace: true }))
const guideLocation = computed(() => hajinMapLocation(route.query))
const { state: keyState } = useDmzKeys()
const marks = computed(() => keyState.value.marks)
const markOf = (report: Report) => { const key = keyOfReport(report.id); return key ? marks.value[key.id] : undefined }

// Layers: the reader's saved choice, plus layers a link showed for this visit only.
const defaults = hajinLayers.filter(layer => layer.on).map(layer => layer.id)
const enabled = ref<string[]>([...defaults])
const visitLayers = ref<string[]>([])
const visit = computed(() => visitLayers.value.filter(id => !enabled.value.includes(id)))
const shown = computed(() => allLayerIds.filter(id => enabled.value.includes(id) || visit.value.includes(id)))
const levelsOn = ref<string[]>([...threatLevels])
const collapsed = ref<string[]>(MAP_SECTIONS.filter(section => !section.open).map(section => section.id))
const hideUsed = ref(false)
const showGrid = ref(true)
const edges = ref<{ refresh: () => void }>()
onUpdated(() => edges.value?.refresh())
const wheelZoom = ref(true)
const scaleOpen = ref(true)
const view = computed(() => route.query.view === 'threat' ? 'threat' : 'map')
const linkedLayer = computed(() => hajinLayer(String(route.query.layer || '')) ? String(route.query.layer) : '')

// Kept in memory only: the quick find, a layer listed from the panel, the
// group listed from a chip, the open fan, the search and the list order.
const focus = ref('')
const listLayer = ref('')
const panelGroup = ref<Group | null>(null)
const fanMember = ref('')
const query = ref('')
const choosingMatch = ref(false)
const listBy = ref<'place' | 'square'>('place')
const hot = ref('')
const layersOpen = ref(false)
type PanelTab = 'filters' | 'results'
const panelTab = ref<PanelTab>('filters')
const panelOpen = ref(false)
const compactResult = ref(false)
const narrow = ref(false)
const touch = ref(false)
const inlineTouch = computed(() => touch.value && narrow.value && !workspace)

const ready = ref(false)
const imageLoading = ref(true)
const imageError = ref(false)
const mapError = ref(false)
const atMin = ref(false)
const atMax = ref(false)
const cursor = ref('')
const copyMessage = ref('')
const announcement = ref('')
const activeStop = ref(0)
const rootRef = ref<HTMLElement>()
const canvasRef = ref<HTMLElement>()
const panelRef = ref<HTMLElement>()
const cardRef = ref<{ focus: () => void }>()
const layersRef = ref<{ focus: () => void }>()
const layersButtonRef = ref<HTMLButtonElement>()
const chooser = ref<InstanceType<typeof DmzMapChooser>>()
const searchRef = ref<HTMLInputElement>()
const workspaceFiltersRef = ref<HTMLButtonElement>()
const { open: spotlightOpen } = useSpotlight()

// Selection: a pin, report or route id. Old ids from renamed reports still resolve.
const selectedId = computed(() => resolvePinId(String(route.query.pin || '')))
const selectedPin = computed(() => { const pin = pinIndex.get(selectedId.value); return pin?.same ? pinIndex.get(pin.same) : pin })
const selectedReport = computed(() => reportIndex.get(selectedId.value))
const selectedRoute = computed(() => routeIndex.get(selectedId.value))
const selected = computed(() => selectedReport.value?.id || selectedPin.value?.id || selectedRoute.value?.id || '')
const selectionName = computed(() => selectedReport.value?.name || selectedPin.value?.name || selectedRoute.value?.name)
const inSheet = computed(() => workspace && narrow.value && panelOpen.value && panelTab.value === 'results' && compactResult.value && !!selected.value)
const roomFocus = computed(() => view.value === 'map' && selectedReport.value?.access && selectedReport.value.precision !== 'near' ? selectedReport.value : undefined)
// Small original drawings reveal buildings covered by baked-in symbols.
// Bounds are in the same north-up pixel frame as the base. See the B5 and
// threat registration notes for the observations behind the drawings.
const closeUps = {
  b5: {
    file: 'b5-clinic-close-up.svg', bounds: [146, 597, 250, 680],
    alt: 'Approximate B5 close-up. The clinic is northeast of Admin Complex No. 2, west of the diagonal access road.',
  },
  netshin: {
    file: 'netshin-close-up.svg', bounds: [748, 708, 850, 763],
    alt: 'Approximate building footprints in The Grid. Netshin Tech Complex is west of DBN Headquarters.',
  },
} as const
type CloseUp = keyof typeof closeUps
const closeUp = computed<CloseUp | undefined>(() => {
  const place = selectedPin.value?.id || selectedReport.value?.namedArea || selectedReport.value?.from
  if (place === 'clinic-b5' && view.value === 'map') return 'b5'
  if (place === 'area-nenshin-tech-complex' || place === 'dbn-headquarters' ||
    (selectedPin.value?.id === 'the-grid' && view.value === 'threat')) return 'netshin'
})
const hiddenDrawings = new Set<CloseUp>()
const shownDrawing = ref<CloseUp>()

// Quick finds temporarily focus a layer, without changing saved preferences.
const hasHajinKeys = computed(() => reports.some(report => markOf(report) === 'held'))
const focusedPins = (find: typeof QUICK_FINDS[number]) => find.pins ? pins.filter(pin => !pin.same && find.layers.some(id => pinHasLayer(pin, id))) : []
const quickFinds = computed(() => QUICK_FINDS.filter(find => !find.held || hasHajinKeys.value).map(find => {
  const found = reports.filter(report => find.layers.includes(report.type) && (!find.held || markOf(report) === 'held') && !(hideUsed.value && markOf(report) === 'used'))
  return { ...find, count: focusedPins(find).length + distinctBankMarkers(found).length }
}))
const focusFind = computed(() => QUICK_FINDS.find(find => find.id === focus.value))
const primaryFinds = computed(() => {
  const ids = ['keys', 'exfils', 'bosses', 'loot', 'sam', 'mine']
  if (workspace) ids.push('banks', 'clinics', 'fires')
  return ids.flatMap(id => quickFinds.value.filter(f => f.id === id))
})
const activeLayers = computed(() => focusFind.value?.layers || shown.value)
const activePreset = computed(() => focus.value || quickFinds.value.find(f => !f.held && f.layers.length === shown.value.length && f.layers.every(id => shown.value.includes(id)))?.id)
const overviewActive = computed(() => !focus.value && shown.value.length === defaults.length && defaults.every(id => shown.value.includes(id)))
const banksVisible = computed(() => (focusFind.value?.layers || shown.value).includes('bank'))
const inFocus = (report: Report) => { const find = focusFind.value; return !find || (find.layers.includes(report.type) && (!find.held || markOf(report) === 'held')) }
const reportShown = (report: Report) => (focusFind.value ? inFocus(report) : shown.value.includes(report.type)) && !(hideUsed.value && markOf(report) === 'used')
const visibleReports = computed(() => {
  // A reviewed door is represented by its official building or the entire sourced square.
  if (roomFocus.value) return []
  const namedAreasVisible = !focusFind.value && shown.value.includes('area')
  return distinctBankMarkers(reports.filter(report => {
    if (report.id === selected.value) return true
    return reportShown(report) && !(report.namedArea && namedAreasVisible)
  }),
    { banksVisible: banksVisible.value, selected: selected.value }) as Report[]
})

// Search: a square lists what sources put there and the places in it; words match in any order.
const search = computed(() => searchMap(query.value, { held: marks.value }) as any)
const searching = computed(() => !!query.value.trim())
const matchIds = computed(() => {
  if (!searching.value) return null
  const found = search.value
  return new Set<string>(found.square ? [...found.sourced, ...found.placeIn, ...found.pins, ...found.routes].map((item: { id: string }) => item.id) : found.items.map((item: { id: string }) => item.id))
})
const layerCount = (id: string) => id === 'route' ? routes.length : isReportedLayer(id) ? reports.filter(report => report.type === id).length : pins.filter(pin => pinHasLayer(pin, id)).length
const counts = computed(() => Object.fromEntries(allLayerIds.map(id => [id, id === 'key-room'
  ? distinctBankMarkers(reports.filter(report => report.type === id && !(hideUsed.value && markOf(report) === 'used'))).length
  : layerCount(id)])))
const levelCounts = Object.fromEntries(threatLevels.map(level => [level, threatParts.filter(part => part.level === level).length]))

// The panel lists one of: a chip's group, search results, a quick find, a layer, or the default list.
const listedLayer = computed(() => listLayer.value || linkedLayer.value)
const listMode = computed(() => panelGroup.value ? 'group' : searching.value ? 'search' : focus.value ? 'focus' : listedLayer.value ? 'layer' : overviewActive.value ? 'default' : 'custom')
const listItems = computed<(Report | Pin)[]>(() => {
  if (listMode.value === 'group') return panelGroup.value!.members.map(id => reportIndex.get(id)!).filter(Boolean)
  if (listMode.value === 'focus') return [
    ...focusedPins(focusFind.value!),
    ...distinctBankMarkers(reports.filter(report => inFocus(report) && !(hideUsed.value && markOf(report) === 'used'))),
  ]
  if (listMode.value === 'custom') return [
    ...pins.filter(pin => !pin.same && shown.value.some(id => pinHasLayer(pin, id))),
    ...visibleReports.value.filter(report => shown.value.includes(report.type)),
  ]
  if (listMode.value === 'layer') {
    const id = listedLayer.value
    return isReportedLayer(id) ? distinctBankMarkers(reports.filter(report => report.type === id && !(hideUsed.value && markOf(report) === 'used'))) : pins.filter(pin => pinHasLayer(pin, id) && !pin.same)
  }
  return []
})
const listGroupsShown = computed(() => listGroups(listItems.value, listBy.value) as { id: string, pin?: string, name: string, square?: string, threat?: string, items: (Report | Pin)[] }[])
const listRoutes = computed(() => listMode.value === 'layer' ? listedLayer.value === 'route' : listMode.value === 'custom' && shown.value.includes('route'))
const listTitle = computed(() => {
  if (listMode.value === 'custom') {
    if (!shown.value.length) return 'All markers hidden'
    if (shown.value.length > 4) return shown.value.length + ' filters'
    return shown.value.map(id => shown.value.length > 2 ? layerShort(id) : hajinLayer(id)!.label).join(' + ')
  }
  if (listMode.value === 'group' && panelGroup.value?.shared) return 'Near ' + squareOf(panelGroup.value.anchor)
  if (listMode.value === 'group') return `At ${placeName(panelGroup.value!.anchorPin) || placeName(panelGroup.value!.top) || 'this spot'}`
  if (listMode.value === 'focus') return focusFind.value!.id === 'mine' ? 'My keys' : focusFind.value!.label
  if (listMode.value === 'layer') return hajinLayer(listedLayer.value)!.label
  return ''
})
const showsKeys = computed(() => (listMode.value === 'custom' && shown.value.includes('key-room')) || (listMode.value === 'focus' && ['keys', 'mine'].includes(focus.value)) || (listMode.value === 'layer' && listedLayer.value === 'key-room'))
const searchRows = computed<Row[]>(() => {
  const found = search.value
  if (found.square) return []
  return found.items.slice(0, 80).map((item: any) => item.kind === 'pin' ? { kind: 'pin', id: item.id, pin: item.item } : item.kind === 'route' ? { kind: 'route', id: item.id, route: item.item } : { kind: 'report', id: item.id, report: item.item })
})
const squareBlocks = computed(() => {
  const found = search.value
  return found.square ? [{ title: `Sources say ${found.square}`, items: found.sourced as Report[] }, { title: `Place is in ${found.square}`, items: found.placeIn as Report[] }].filter(block => block.items.length) : []
})
const threatGroups = computed(() => [...threatLevels].reverse().filter(level => levelsOn.value.includes(level))
  .map(level => ({ level, parts: threatParts.filter(part => part.level === level) })).filter(group => group.parts.length))
const isReport = (item: Report | Pin): item is Report => 'tier' in item
const rowSub = (report: Report) => [siteLabel(report), report.squares?.length ? report.squares.join(' / ') : ''].filter(Boolean).join(' · ')
const pinSub = (pin: Pin) => PLACES.includes(pin.layer) ? `${hajinLayer(pin.layer)!.one} · ${pin.square}${pin.threat ? ` · ${pin.threat}` : ''}` : `Near ${placeName(pin.near)} · ${pin.square}`
const pinTitle = (pin: Pin) => PLACES.includes(pin.layer) || pin.layer === 'bank' ? pin.name : hajinLayer(pin.layer)!.one
const inPlace = (pin: Pin) => reports.filter(report => report.top === pin.id).length

// Leaflet
let map: L.Map | undefined
let overlay: L.ImageOverlay | undefined
let drawing: L.ImageOverlay | undefined
let placeLayer: L.LayerGroup | undefined
let siteLayer: L.LayerGroup | undefined
let gridLayer: L.LayerGroup | undefined
let squareLayer: L.LayerGroup | undefined
let areaLayer: L.LayerGroup | undefined
let routeLayer: L.LayerGroup | undefined
let observer: ResizeObserver | undefined
let sizeObserver: ResizeObserver | undefined
let sheetObserver: ResizeObserver | undefined
let motionQuery: MediaQueryList | undefined
let pointerQuery: MediaQueryList | undefined
let reducedMotion = false
let fitZoom = 0
let frame = 0
let copyTimer: ReturnType<typeof setTimeout> | undefined
let queryTimer: ReturnType<typeof setTimeout> | undefined
let disposed = false
let fromMap = false
let lastWidth = 0
let lastHeight = 0
let groups: Group[] = []
let groupIndex = new Map<string, Group>()
let groupOf = new Map<string, string>()
let groupSignature = ''
// Marker elements by pin, report or group key, for hover highlights without a rebuild.
const elements = new Map<string, HTMLElement>()

const point = (at: number[]) => { const [u, v] = toArt([at[0]!, at[1]!]); return L.latLng(H - v, u) }
const imageBounds = () => L.latLngBounds([0, 0], [H, W])
function squareBounds(square: string) {
  const { cell } = hajinMap.grid
  const [x, y] = squareCentre(square)
  return L.latLngBounds(point([x - cell / 2, y + cell / 2]), point([x + cell / 2, y - cell / 2]))
}
const animate = () => ({ animate: !reducedMotion })
const detail = () => !map ? 'far' : map.getZoom() - fitZoom < 0.6 ? 'far' : map.getZoom() - fitZoom < 1.35 ? 'mid' : 'near'
const radius = () => touch.value ? 42 : 34
// On a phone the selected site's peek card covers the bottom of the map.
// Frame the marker above it and below the HUD.
function clearStrip() {
  const box = canvasRef.value!.getBoundingClientRect()
  const top = Math.max(0, ...[...rootRef.value!.querySelectorAll('.tm-hud, .tm-only')].map(element => element.getBoundingClientRect().bottom - box.top))
  const sheetTop = panelRef.value ? panelRef.value.getBoundingClientRect().top - box.top : box.height
  return { box, top, bottom: sheetTop > top + 40 ? Math.min(box.height, sheetTop) : box.height }
}
function framePad(): L.FitBoundsOptions {
  if (!inSheet.value || !canvasRef.value) return { padding: L.point(30, 30) }
  const { box, top, bottom } = clearStrip()
  return { paddingTopLeft: L.point(24, top + 12), paddingBottomRight: L.point(24, Math.max(24, box.height - bottom + 12)) }
}
// setView that centres the spot in the clear strip.
function showAt(at: [number, number], zoom: number) {
  if (!map) return
  if (!inSheet.value || !canvasRef.value) { map.setView(point(at), zoom, animate()); return }
  const { box, top, bottom } = clearStrip()
  map.setView(point(at), zoom, { animate: false })
  map.panBy([0, box.height / 2 - (top + bottom) / 2], animate())
}

function updateZoom() {
  if (!map) return
  atMin.value = map.getZoom() <= map.getMinZoom()
  atMax.value = map.getZoom() >= map.getMaxZoom()
  canvasRef.value?.setAttribute('data-detail', detail())
}
// District and building ratings can be less than ten base pixels apart.
// Allow more magnification for that overlay and direct named-area handoffs.
const zoomLimit = () => fitZoom + (view.value === 'threat' || closeUp.value === 'netshin' || selectedPin.value?.layer === 'area' ? 4.25 : 2.75)
function landmarkZoom(at: [number, number]) {
  let zoom = fitZoom + (inSheet.value ? 2.25 : 1.5)
  const nearby = view.value === 'threat'
    ? threatMarkers(levelsOn.value, true).keys()
    : hajinPins.filter(pin => ['area', 'poi'].includes(pin.layer)).map(pin => pin.id)
  for (const id of nearby) {
    const other = pinIndex.get(id)?.at
    if (!other) continue
    const distance = Math.hypot(other[0] - at[0], other[1] - at[1])
    if (distance) zoom = Math.max(zoom, Math.ceil(4 * Math.log2(40 / pxPerUnit(0) / distance)) / 4)
  }
  return Math.min(zoomLimit(), zoom)
}
function measure() {
  if (!map) return
  // getBoundsZoom clamps to the current limits, so open them first.
  map.setMinZoom(-8)
  map.setMaxZoom(8)
  fitZoom = map.getBoundsZoom(imageBounds(), false, L.point(16, 16))
  map.setMinZoom(fitZoom - 0.25)
  map.setMaxZoom(zoomLimit())
}
function fit() {
  if (!map) return
  measure()
  map.fitBounds(imageBounds(), { padding: [8, 8], animate: false })
  updateZoom()
}
function zoomBy(step: number) {
  if (!map) return
  const zoom = Math.min(map.getMaxZoom(), Math.max(map.getMinZoom(), map.getZoom() + step))
  if (inSheet.value && canvasRef.value) {
    // Keep the middle of the visible strip stationary when the card covers the map center.
    const { box, top, bottom } = clearStrip()
    map.setZoomAround(L.point(box.width / 2, (top + bottom) / 2), zoom, animate())
  } else map.setZoom(zoom, animate())
}

function renderGrid() {
  gridLayer?.clearLayers()
  if (!map || !showGrid.value) return
  gridLayer ||= L.layerGroup().addTo(map)
  const { left, top, cell, columns, rows } = hajinMap.grid
  const right = left + columns.length * cell, bottom = top + rows * cell
  const line = { className: 'tm-grid-line', weight: 1, interactive: false, pane: 'tmGrid' }
  for (let i = 0; i <= columns.length; i++) L.polyline([point([left + i * cell, top]), point([left + i * cell, bottom])], line).addTo(gridLayer)
  for (let j = 0; j <= rows; j++) L.polyline([point([left, top + j * cell]), point([right, top + j * cell])], line).addTo(gridLayer)
}

// The squares a search names or a selected site's sources give, outlined, and
// the ground a rough or somewhere-in site could be on.
function renderAreas() {
  squareLayer?.clearLayers()
  areaLayer?.clearLayers()
  if (!map) return
  squareLayer ||= L.layerGroup().addTo(map)
  areaLayer ||= L.layerGroup().addTo(map)
  const squares = new Map<string, string>()
  if (!roomFocus.value && search.value.square) squares.set(search.value.square, '')
  const report = selectedReport.value
  if (report && (!roomFocus.value || report.gridOnly)) {
    const area = reportArea(report)
    if (area?.circle) L.circle(point(area.circle.at), { radius: area.circle.radius * hajinMap.toArt.scale, pane: 'tmArea', className: 'tm-area', weight: 2, dashArray: '6 6', interactive: false }).addTo(areaLayer)
    const given = report.squares?.length ? report.squares : report.precision === 'square' ? [report.square] : []
    // A second label over a mapped approach can obscure the actual pin.
    // Keep the highlighted square and give the grid in the location card.
    const tag = report.squaresDisagree && given.length > 1 ? `Sources disagree: ${given.join(' / ')}`
      : report.precision === 'near' ? '' : report.access ? `Search square ${given[0]}`
      : report.type === 'key-room' ? `Reported ${given[0]}` : `Search ${given[0]}`
    given.forEach((item, index) => squares.set(item, index ? '' : tag))
  }
  for (const [item, tag] of squares) {
    L.rectangle(squareBounds(item), { className: 'tm-square', pane: 'tmGrid', weight: 2, dashArray: '6 5', fillOpacity: 0.1, interactive: false }).addTo(squareLayer)
    if (!tag) continue
    const label = document.createElement('span')
    label.textContent = tag
    const [x, y] = squareCentre(item)
    L.marker(point([x - hajinMap.grid.cell / 2, y - hajinMap.grid.cell / 2]), { interactive: false, keyboard: false, icon: L.divIcon({ html: label, className: 'tm-square-tag', iconSize: [0, 0], iconAnchor: [-4, -4] }) }).addTo(squareLayer)
  }
}
function areaBounds(report: Report) {
  const area = reportArea(report)
  const latlngs: L.LatLng[] = [point(report.at)]
  if (area?.circle) {
    const r = area.circle.radius
    latlngs.push(point([area.circle.at[0] - r, area.circle.at[1] - r]), point([area.circle.at[0] + r, area.circle.at[1] + r]))
  }
  let bounds = L.latLngBounds(latlngs)
  for (const square of area?.squares || []) bounds = bounds.extend(squareBounds(square))
  return bounds
}

// Markers are buttons: Enter and Space pick them, as a click does.
function asButton(marker: L.Marker, id: string, label: string, pressed: boolean | null, activate: () => void) {
  const element = marker.getElement()
  if (!element) return
  element.dataset.pin = id
  element.setAttribute('role', 'button')
  element.setAttribute('aria-label', label)
  if (element.classList.contains('tm-marker--chip') && !element.querySelector('.is-open')) element.setAttribute('aria-haspopup', 'dialog')
  if (pressed !== null) element.setAttribute('aria-pressed', String(pressed))
  const onKey = (event: Event) => { if ([' ', 'Enter'].includes((event as KeyboardEvent).key)) { event.preventDefault(); L.DomEvent.stopPropagation(event); activate() } }
  L.DomEvent.on(element, 'keydown', onKey)
  marker.on('dblclick', e => L.DomEvent.stopPropagation(e.originalEvent))
  marker.on('remove', () => L.DomEvent.off(element, 'keydown', onKey))
  elements.set(id, element)
}

// Keep the number centered on the source point even when a label moves.
type Rating = { level: string, major: boolean }
const ratingNumber = (rating: Rating) => threatLevels.indexOf(rating.level) + 1
const shortPlaces: Record<string, string> = {
  '14th-political-prison': 'Prison', 'chang-san-air-base': 'Air Base', 'imjin-farmland': 'Farmland',
  'cheongun-village': 'Cheongun', 'haneul-nuclear-reactor': 'Reactor', 'mirae-general-hospital': 'Hospital',
  'nurigo-mall': 'NuriGO', 'cheonwang-peak-array': 'Array', 'songdo-wharf': 'Wharf',
  'wolves-stadium': 'Stadium', 'hajin-river-heights': 'Heights',
}
const placeLayerId = (pin: Pin) => pinHasLayer(pin, 'bank') && banksVisible.value ? 'bank' : pin.layer
function placeIcon(pin: Pin, selectedHere: boolean, dim: boolean, rating?: Rating) {
  const root = document.createElement('span')
  const iconLayer = placeLayerId(pin)
  root.className = `tm-pin tm-pin--${iconLayer}${selectedHere ? ' is-on' : ''}${dim ? ' is-dim' : ''}${pin.same ? ' is-twin' : ''}`
  if (pin.precision) root.dataset.precision = pin.precision
  if (pin.layer === 'clinic' || pin.layer === 'fire' || iconLayer === 'bank') root.classList.add('tm-building')
  if (rating) {
    root.classList.add('tm-rating', rating.major ? 'is-major' : 'is-part')
    root.dataset.threat = threatClass(rating.level)!
  }
  const glyph = document.createElement('span')
  glyph.className = 'tm-glyph'
  if (rating) glyph.textContent = String(ratingNumber(rating))
  else if (pin.layer === 'compound') glyph.textContent = pin.name.split(' ').at(-1)![0]!
  else glyph.innerHTML = svg(iconLayer, pin.id)
  root.append(glyph)
  if ((PLACES.includes(pin.layer) && !pin.same) || pin.layer === 'clinic') {
    // Keep the number and the place name separate in the marker's text.
    if (rating) root.append(' ')
    const label = document.createElement('span')
    label.className = 'tm-label'
    const compact = !selectedHere && !rating && map && map.getSize().x < 530 && detail() === 'far'
    label.textContent = pin.layer === 'clinic' ? pin.square : compact ? shortPlaces[pin.id] || pin.name : pin.name
    root.append(label)
  }
  return root
}
// Keep labels clear of other symbols. Only the text moves. The marker always
// stays on its registered point, including when a neighboring label is hidden.
let labelFrame = 0
function queueLabels() {
  if (labelFrame) return
  labelFrame = requestAnimationFrame(() => {
    labelFrame = 0
    const canvas = canvasRef.value
    if (!canvas || !map) return
    const bounds = canvas.getBoundingClientRect()
    const controls = [...canvas.parentElement!.querySelectorAll<HTMLElement>('.tm-hud > *, .tm-controls, .tm-rating-key, .tm-only, .dmz-grid-edge')]
      .filter(el => el.offsetWidth).map(el => el.getBoundingClientRect())
    positionSymbols(canvas, bounds, controls)
    const occupied = controls.concat([...canvas.querySelectorAll<HTMLElement>('.tm-glyph, .tm-tag-box, .tm-chip-in, .tm-group-count, .tm-stop, .tm-square-tag span')]
      .filter(el => el.offsetWidth).map(el => el.getBoundingClientRect()))
    const labels = [...canvas.querySelectorAll<HTMLElement>('.tm-pin .tm-label, .tm-tag.is-on .tm-label')]
    const priority = (el: HTMLElement) => el.closest('.is-on') ? -1 : el.closest('.tm-pin--clinic') ? 0 : el.closest('.tm-pin--poi') ? 1 : 2
    labels.sort((a, b) => priority(a) - priority(b))
    // Read sizes together so the placement pass does not force a layout per pin.
    const sizes = labels.map(label => ({ label, box: label.parentElement!.getBoundingClientRect(), w: label.offsetWidth, h: label.offsetHeight }))
    for (const { label, box, w, h } of sizes) {
      if (!w || !h) continue
      const cx = box.x + box.width / 2, cy = box.y + box.height / 2
      const active = label.parentElement!.classList.contains('is-on')
      const spots: [number, number][] = [[-w / 2, 19], [-w / 2, -19 - h], [19, -h / 2], [-19 - w, -h / 2]]
      for (const x of [-w + 12, -12]) spots.push([x, 19], [x, -19 - h])
      if (active) {
        // Shift long names along the top or bottom of the symbol on narrow maps.
        for (const x of [bounds.left + 4 - cx, bounds.right - 4 - w - cx, -w + 12, -12]) {
          if (x <= 0 && x + w >= 0) spots.push([x, 17], [x, -17 - h])
        }
      }
      const findClear = (avoid: DOMRect[]) => spots.find(([dx, dy]) => {
        const x = cx + dx, y = cy + dy
        return x >= bounds.left + 2 && x + w <= bounds.right - 2 && y >= bounds.top + 2 && y + h <= bounds.bottom - 2
          && !avoid.some(r => x < r.right + 2 && x + w > r.left - 2 && y < r.bottom + 2 && y + h > r.top - 2)
      })
      // The current selection takes precedence over adjacent sites, never controls.
      const spot = findClear(occupied) || (active ? findClear(controls) : undefined)
      label.classList.toggle('is-crowded', !spot)
      const [dx, dy] = spot || spots[0]!
      label.style.left = `${box.width / 2 + dx}px`
      label.style.top = `${box.height / 2 + dy}px`
      label.style.transform = 'none'
      if (spot) occupied.push(new DOMRect(cx + dx, cy + dy, w, h))
    }
  })
}
type PlaceRow = { pin: Pin, isSelected: boolean, dim: boolean, rating?: Rating }
const nearbyPlaces = new Map<string, PlaceRow[]>()
function placeGroups(rows: PlaceRow[], projection: L.Map): PlaceRow[][] {
  // Small sets get separate symbols with leaders. When many service or
  // landmark filters are combined, group only overlapping screen targets.
  nearbyPlaces.clear()
  // A single service layer such as the nine clinics should be usable
  // directly with the overview landmarks and the X01 entrance still on.
  const serviceCount = rows.filter(row => row.pin.layer !== 'poi').length
  const fewServices = serviceCount <= 10 && groups.length <= 1
  const { x: width, y: height } = projection.getSize()
  const crowded = Math.min(width, height) < 350 && rows.length + groups.length > 16
  if (!crowded && (rows.length <= 16 || fewServices)) return rows.map(row => [row])
  const standalone = (row: PlaceRow) => row.isSelected || row.rating || (fewServices && row.pin.layer !== 'poi')
  const scale = pxPerUnit(projection.getZoom())
  const gap = touch.value ? 46 : 40
  const mixed = new Set(rows.map(row => placeLayerId(row.pin))).size > 1
  const candidates = rows.filter(row => {
    if (standalone(row)) return true
    const near = nearestGroup(groups, row.pin.at, scale, { x: gap + 9, y: gap })
    if (!near) return true
    const cluster = nearbyPlaces.get(near.key) || []
    cluster.push(row)
    nearbyPlaces.set(near.key, cluster)
    return false
  }).map(row => ({
    top: standalone(row) ? 'selected' : row.dim ? 'dim' : 'site',
    members: [row], anchor: row.pin.at,
  })).sort((a, b) => Number(a.top === 'dim') - Number(b.top === 'dim'))
  return compactGroups(candidates, scale, { x: mixed ? 56 : gap, y: gap }).map(group => group.members)
}

function addPlaceGroup(rows: PlaceRow[], projection: L.Map, layer: L.LayerGroup, sites?: Group) {
  const at = sites?.anchor || rows[0]!.pin.at
  const closest = nearestFirst(at)
  const pinsHere = rows.map(row => row.pin).sort(closest)
  const pin = pinsHere[0]!
  const members = sites?.members.map(id => reportIndex.get(id)!) || []
  const places = [...pinsHere.map(p => ({
    name: p.same ? p.name + ' fortress' : p.near && !PLACES.includes(p.layer) ? p.name + ' · ' + placeName(p.near) : p.name,
    at: p.at, layer: placeLayerId(p), place: p.id, square: p.square, category: hajinLayer(placeLayerId(p))!.one,
    keywords: hajinLayer(placeLayerId(p))!.label, choose: () => pick(p.same || p.id),
  })), ...members.map(reportChoice)].sort(closest)
  const title = places.length + ' nearby locations · ' + [...new Set(places.map(p => layerShort(p.layer)))].join(', ')
  const icon = document.createElement('span')
  const dim = rows.every(r => r.dim) && members.every(r => !matchIds.value?.has(r.id))
  icon.className = 'tm-chip-m' + (dim ? ' is-dim' : '')
  const other = pinsHere.find(p => placeLayerId(p) !== placeLayerId(pin))
  const second = members[0] ? svg(members[0].type) : other ? svg(placeLayerId(other), other.id) : ''
  const faces = svg(placeLayerId(pin), pin.id) + second
  icon.innerHTML = `<span class="tm-chip-in">${faces}<b class="tm-group-count">${places.length}</b></span>`
  const marker = L.marker(point(at), {
    icon: L.divIcon({ html: icon, className: 'tm-marker tm-marker--chip tm-place-group', iconSize: [0, 0] }),
    riseOnHover: true, zIndexOffset: 7000,
  })
  const activate = () => chooser.value?.open(places, projection.getZoom() < projection.getMaxZoom()
    ? () => showAt(at, Math.min(projection.getMaxZoom(), projection.getZoom() + 1.25)) : undefined)
  const tip = document.createElement('span')
  tip.textContent = title
  marker.bindTooltip(tip, { direction: 'top', offset: [0, -20], className: 'tm-tip' })
  marker.on('click', activate)
  marker.addTo(layer)
  asButton(marker, sites?.key || pin.id, title, null, activate)
}
function renderPlaces() {
  queueLabels()
  if (!map || !placeLayer) return
  const focused = (document.activeElement as HTMLElement | null)?.dataset?.pin
  placeLayer.clearLayers()
  for (const id of [...elements.keys()]) if (pinIndex.has(id)) elements.delete(id)
  const on = new Set(shown.value)
  const threat = view.value === 'threat'
  const ratings = threat ? threatMarkers(levelsOn.value, detail() !== 'far') as Map<string, Rating> : new Map<string, Rating>()
  const current = selectedPin.value?.id || (roomFocus.value?.gridOnly ? undefined : roomFocus.value?.anchor)
  const hits = matchIds.value
  const z = { clinic: 11500, fire: 11500, bank: 11500, poi: 10000, fortress: 8000, compound: 6000, area: 4000 } as Record<string, number>
  const rows: PlaceRow[] = []
  for (const pin of pins) {
    if (roomFocus.value && (roomFocus.value.gridOnly || pin.id !== roomFocus.value.anchor)) continue
    const isSelected = pin.id === current || (!!pin.same && pin.same === current)
    // A bank and its open vault share a building marker, not two stacked pins.
    if (selectedReport.value?.bank === pin.id || selectedReport.value?.namedArea === pin.id) continue
    const find = focusFind.value
    const inQuickFind = find?.pins && find.layers.some(id => pinHasLayer(pin, id))
    const rating = ratings.get(pin.id)
    // Threat adds ratings to the user's layers. Filtered-out major markers
    // disappear, while explicitly enabled services and quick finds stay put.
    const ordinary = on.has(pin.layer) && !find && !(threat && pin.layer === 'poi')
    const visible = rating || inQuickFind || (!find && banksVisible.value && pinHasLayer(pin, 'bank')) || ordinary
    if (!visible && !isSelected) continue
    const dim = !roomFocus.value && !!hits && !hits.has(pin.id) && !(pin.same && hits.has(pin.same))
    if (pin.same && on.has('poi') && !rating && detail() === 'far' && !threat) continue
    rows.push({ pin, isSelected, dim, rating })
  }
  for (const group of placeGroups(rows, map)) {
    if (group.length > 1) {
      addPlaceGroup(group, map, placeLayer)
      continue
    }
    const { pin, isSelected, dim, rating } = group[0]!
    const marker = L.marker(point(pin.at), {
      icon: L.divIcon({ html: placeIcon(pin, isSelected, dim, rating), className: 'tm-marker', iconSize: [30, 30], iconAnchor: [15, 15] }),
      keyboard: true, riseOnHover: true, zIndexOffset: (rating && !rating.major ? 10500 : z[pin.layer] || 0) + (isSelected ? 20000 : 0) + (dim ? -20000 : 0),
    })
    if (!PLACES.includes(pin.layer) || pin.same) {
      const tip = document.createElement('span')
      tip.textContent = pin.same ? `${pin.name} (fortress)` : `${pin.name} · ${pin.square} · near ${placeName(pin.near)}`
      marker.bindTooltip(tip, { direction: 'top', offset: [0, -12], className: 'tm-tip' })
    }
    const activate = () => { fromMap = true; select(pin.same || pin.id) }
    marker.on('click', activate)
    marker.addTo(placeLayer)
    const own = reports.filter(report => report.from === pin.id || report.anchor === pin.id).length
    const label = [pin.same ? `${pin.name} fortress` : pinTitle(pin), PLACES.includes(pin.layer) ? hajinLayer(pin.layer)!.one : '', `square ${pin.square}`, pin.precision === 'building' ? 'building location' : pin.precision === 'near' ? 'approximate area' : '', rating ? `${rating.major ? 'Highest selected' : 'Local'} AI threat ${rating.level}` : '', pin.near ? `near ${placeName(pin.near)}` : '', own ? `${own} reported ${own === 1 ? 'site' : 'sites'}` : ''].filter(Boolean).join(', ')
    asButton(marker, pin.id, rating ? `Threat level ${ratingNumber(rating)} · ${label}` : label, isSelected, activate)
  }
  if (focused && pinIndex.has(focused)) elements.get(focused)?.focus({ preventScroll: true })
}

// Reported sites. Groups are worked out for the current zoom; one member is
// its own tag, more make a chip, and the open chip spreads into a fan.
function regroup() {
  if (!map) return false
  const showThreatParts = view.value === 'threat' && detail() !== 'far'
  const sites = visibleReports.value
    .filter(report => !showThreatParts || !report.namedArea || report.id === selected.value || !levelsOn.value.includes(report.threat || ''))
    .map(report => ({ id: report.id, at: report.at, top: report.id === selected.value ? 'selected' : report.top, tier: report.tier, type: report.type, name: report.name }))
  const scale = pxPerUnit(map.getZoom())
  const mixed = new Set(sites.map(site => site.type)).size > 1
  const gap = { x: mixed ? 56 : 38, y: touch.value ? 42 : 38 }
  // Merge identical positions first. Using a second distance threshold here
  // could chain a whole district into one group via intermediate neighbors.
  groups = compactGroups(groupSites(sites, scale, 0), scale, gap) as Group[]
  groupIndex = new Map(groups.map(group => [group.key, group]))
  groupOf = new Map(groups.flatMap(group => group.members.map(id => [id, group.key] as [string, string])))
  const signature = groups.map(group => `${group.key}:${group.members.join(',')}`).join('|')
  const changed = signature !== groupSignature
  groupSignature = signature
  return changed
}
const fanKey = () => { const key = groupOf.get(fanMember.value); return key && (groupIndex.get(key)?.members.length || 0) > 1 ? key : '' }
function tagLabel(report: Report) {
  const mark = markOf(report)
  return [report.name, reportLabel(report.type), siteLabel(report), mark === 'held' ? 'key held' : mark === 'used' ? 'key used' : ''].filter(Boolean).join(', ')
}
function tagIcon(report: Report, state: { selected: boolean, dim: boolean }) {
  const mark = markOf(report)
  const root = document.createElement('span')
  root.className = `tm-tag is-${report.tier}${state.selected ? ' is-on' : ''}${state.dim ? ' is-dim' : ''}${mark ? ` is-${mark}` : ''}${hot.value === report.id ? ' is-hot' : ''}`
  root.style.setProperty('--tm-c', layerColor(report.type))
  root.innerHTML = `<span class="tm-tag-box">${svg(report.type)}</span>`
  if (state.selected) {
    const label = document.createElement('span')
    label.className = 'tm-label'
    label.textContent = report.name
    root.append(label)
  }
  return root
}
function chipCounts(members: Report[]) {
  const byType = new Map<string, number>()
  for (const report of members) byType.set(report.type, (byType.get(report.type) || 0) + 1)
  return [...byType].map(([type, count]) => `${count} ${count === 1 ? reportLabel(type).toLowerCase() : hajinLayer(type)!.label.toLowerCase()}`).join(', ')
}
const groupName = (group: Group) => group.shared ? 'grid ' + squareOf(group.anchor) : placeName(group.anchorPin) || placeName(group.top) || `square ${reportIndex.get(group.members[0]!)?.square}`
const reportChoice = (report: Report) => ({
  at: report.at, name: report.name, square: report.square, layer: report.type, category: reportLabel(report.type),
  keywords: [layerShort(report.type), hajinLayer(report.type)?.label, placeName(report.anchor || ''), ...(report.squares || [])].join(' '),
  choose: () => pick(report.id),
})
function renderSites() {
  queueLabels()
  if (!map || !siteLayer) return
  const focused = (document.activeElement as HTMLElement | null)?.dataset?.pin
  siteLayer.clearLayers()
  for (const id of [...elements.keys()]) if (!pinIndex.has(id)) elements.delete(id)
  const hits = matchIds.value
  const open = fanKey()
  const order = MAP_SECTIONS.flatMap(section => section.layers)
  const focusLayers = focusFind.value?.layers || []
  for (const group of groups) {
    const attached = nearbyPlaces.get(group.key)
    if (attached) {
      addPlaceGroup(attached, map, siteLayer, group)
      continue
    }
    const members = group.members.map(id => reportIndex.get(id)!)
    if (members.length === 1) {
      const report = members[0]!
      const isSelected = report.id === selected.value
      const dim = !!hits && !hits.has(report.id)
      const marker = L.marker(point(report.at), { icon: L.divIcon({ html: tagIcon(report, { selected: isSelected, dim }), className: 'tm-marker', iconSize: [30, 30], iconAnchor: [15, 15] }), keyboard: true, zIndexOffset: 12000 + (isSelected ? 20000 : 0) + (dim ? -20000 : 0) })
      if (!isSelected) {
        const tip = document.createElement('span')
        tip.textContent = `${report.name} · ${siteLabel(report)}`
        marker.bindTooltip(tip, { direction: 'top', offset: [0, -12], className: 'tm-tip' })
      }
      const activate = () => { fromMap = true; select(report.id) }
      marker.on('click', activate)
      marker.addTo(siteLayer)
      asButton(marker, report.id, tagLabel(report), isSelected, activate)
      continue
    }
    // Anchor the group on a real location, then resolve screen collisions.
    const isOpen = group.key === open
    const beside = !!group.anchorPin
    const types = [...new Set(members.map(report => report.type))].sort((a, b) => Number(focusLayers.includes(b)) - Number(focusLayers.includes(a)) || order.indexOf(a) - order.indexOf(b))
    const pinned = members.every(report => report.tier === 'pinned')
    const dim = !!hits && !members.some(report => hits.has(report.id))
    const holds = members.some(report => report.id === selected.value || report.id === hot.value)
    const chip = document.createElement('span')
    chip.className = `tm-chip-m${beside ? ' is-beside' : ''}${pinned ? ' is-pinned' : ''}${isOpen ? ' is-open' : ''}${dim ? ' is-dim' : ''}${holds ? ' is-hot' : ''}`
    const faces = types.slice(0, 2).map(type => svg(type)).join('')
    chip.innerHTML = isOpen
      ? '<span class="tm-chip-in"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></span>'
      : `<span class="tm-chip-in">${faces}<b class="tm-group-count">${members.length}</b></span>`
    const marker = L.marker(point(group.anchor), { icon: L.divIcon({ html: chip, className: 'tm-marker tm-marker--chip', iconSize: [0, 0], iconAnchor: [0, 0] }), keyboard: true, zIndexOffset: 14000 + (isOpen ? 30000 : 0) + (dim ? -20000 : 0) })
    const name = groupName(group)
    const tip = document.createElement('span')
    tip.textContent = isOpen ? 'Close the fan' : `${members.length} sites at ${name}: ${chipCounts(members)}`
    marker.bindTooltip(tip, { direction: 'top', offset: [0, -20], className: 'tm-tip' })
    const activate = () => {
      if (isOpen) { closeFan(true); return }
      chooser.value?.open(members.map(reportChoice).sort(nearestFirst(group.anchor)), () => { fromMap = true; activateGroup(group.key) })
    }
    marker.on('click', activate)
    marker.addTo(siteLayer)
    asButton(marker, group.key, `${members.length} reported sites near ${name} · ${chipCounts(members)}. ${isOpen ? 'Close group.' : 'Choose a location.'}`, null, activate)
    if (isOpen) renderFan(group, members)
  }
  fadeAround(open ? groupIndex.get(open)!.anchor : null)
  if (focused && !pinIndex.has(focused)) elements.get(focused)?.focus({ preventScroll: true })
}
// The fan: members on rings around the group's spot, each with a leg to its own spot.
function renderFan(group: Group, members: Report[]) {
  if (!map || !siteLayer) return
  const anchor = map.latLngToLayerPoint(point(group.anchor))
  const place = group.anchorPin ? pinIndex.get(group.anchorPin) : undefined
  const gap = place?.layer === 'poi' ? 180 : place ? 90 : 180
  const slots = fanOffsets(members.length, { touch: touch.value, gap })
  if (!place || !shown.value.includes(place.layer)) L.circleMarker(point(group.anchor), { radius: 3, className: 'tm-fan-dot', interactive: false }).addTo(siteLayer)
  slots.forEach((slot, index) => {
    const more = slot.more
    const report = members[index]!
    const root = document.createElement('span')
    root.className = 'tm-fan-slot'
    root.style.transform = `translate(${slot.dx}px, ${slot.dy}px)`
    if (more) root.innerHTML = `<span class="tm-tag tm-tag--more"><span class="tm-tag-box"><b>+${more}</b></span></span>`
    else {
      const hub = map!.latLngToLayerPoint(point(report.at))
      const vx = hub.x - anchor.x - slot.dx, vy = hub.y - anchor.y - slot.dy
      const leg = document.createElement('i')
      leg.className = `tm-leg is-${report.tier}`
      leg.style.width = `${Math.hypot(vx, vy)}px`
      leg.style.transform = `rotate(${Math.atan2(vy, vx)}rad)`
      root.append(leg, tagIcon(report, { selected: report.id === selected.value, dim: !!matchIds.value && !matchIds.value.has(report.id) }))
    }
    const marker = L.marker(point(group.anchor), { icon: L.divIcon({ html: root, className: 'tm-marker tm-marker--fan', iconSize: [0, 0], iconAnchor: [0, 0] }), keyboard: true, zIndexOffset: 40000 + index })
    const activate = more ? () => { panelGroup.value = { ...group }; showDetails() } : () => { fromMap = true; select(report.id) }
    if (!more) {
      const tip = document.createElement('span')
      tip.textContent = `${report.name} · ${siteLabel(report)}`
      marker.bindTooltip(tip, { direction: 'top', offset: [slot.dx, slot.dy - 14], className: 'tm-tip' })
    }
    marker.on('click', activate)
    marker.addTo(siteLayer!)
    asButton(marker, more ? `${group.key}+more` : report.id, more ? `${more} more sites here. Show them in the list.` : tagLabel(report), more ? null : report.id === selected.value, activate)
  })
}
// While a fan is open, markers close to it step back so its members read.
function fadeAround(anchor: [number, number] | null) {
  if (!map) return
  const open = fanKey()
  const centre = anchor ? map.latLngToContainerPoint(point(anchor)) : null
  for (const [id, element] of elements) {
    const at = pinIndex.get(id)?.at || groupIndex.get(id)?.anchor || reportIndex.get(id)?.at
    const inFan = !!open && (id === open || id.startsWith(`${open}+`) || groupOf.get(id) === open)
    const near = !!centre && !!at && !inFan && map.latLngToContainerPoint(point(at)).distanceTo(centre) < 100
    element.classList.toggle('is-faded', near)
  }
}
function setHot(id: string) {
  const before = hot.value
  hot.value = id
  for (const value of [before, id]) {
    if (!value) continue
    const target = elements.get(value) || elements.get(groupOf.get(value) || '')
    target?.querySelector('.tm-tag, .tm-chip-m')?.classList.toggle('is-hot', value === id)
  }
}

// A chip zooms in when its members would split apart closer in; otherwise it opens its fan.
function activateGroup(key: string) {
  const group = groupIndex.get(key)
  if (!group || !map) return
  const viaKeyboard = !fromMap || (document.activeElement as HTMLElement | null)?.dataset?.pin === key
  panelGroup.value = { ...group }
  const members = group.members.map(id => reportIndex.get(id)!)
  const sites = members.map(report => ({ id: report.id, at: report.at, top: report.top, tier: report.tier, type: report.type, name: report.name }))
  const splits = groupSites(sites, pxPerUnit(map.getMaxZoom()), radius()).length > 1
  announce(`Showing ${members.length} sites at ${groupName(group)}`)
  if (splits && map.getZoom() < map.getMaxZoom() - 0.01) {
    fanMember.value = ''
    map.fitBounds(L.latLngBounds(members.map(report => point(report.at))), { ...framePad(), padding: L.point(64, 64), maxZoom: map.getMaxZoom(), ...animate() })
    return
  }
  fanMember.value = group.members[0]!
  if (detail() === 'far') showAt(group.anchor, fitZoom + 0.75)
  else renderSites()
  if (viaKeyboard) nextTick(() => elements.get(group.members[0]!)?.focus({ preventScroll: true }))
}
function closeFan(refocus = false) {
  const key = fanKey()
  fanMember.value = ''
  renderSites()
  if (refocus && key) nextTick(() => elements.get(key)?.focus({ preventScroll: true }))
}

// Routes draw as a line over the art, under the markers.
function renderRoutes() {
  routeLayer?.clearLayers()
  if (!map || roomFocus.value) return
  routeLayer ||= L.layerGroup().addTo(map)
  const on = shown.value.includes('route') && !focusFind.value
  const chosen = selectedRoute.value?.id
  const hits = searching.value ? new Set(searchRows.value.filter(item => item.kind === 'route').map(item => item.id)) : null
  for (const item of routes) {
    const isSelected = item.id === chosen
    if (!on && !isSelected) continue
    const dim = !!hits && !hits.has(item.id)
    const line = item.path.map(at => point(at))
    const state = `${isSelected ? ' is-on' : ''}${dim ? ' is-dim' : ''}`
    L.polyline(line, { pane: 'tmRoutes', className: `tm-route-casing${state}`, weight: isSelected ? 8 : 6, interactive: false }).addTo(routeLayer)
    L.polyline(line, { pane: 'tmRoutes', className: `tm-route${state}`, weight: isSelected ? 4 : 2.5, interactive: false }).addTo(routeLayer)
    const hit = L.polyline(line, { pane: 'tmRoutes', className: 'tm-route-hit', weight: 18, opacity: 0 })
    const tip = document.createElement('span')
    tip.textContent = isSelected ? `${item.name} · ${item.stops.length} stops` : `Route: ${item.name} · tap for its stops`
    hit.bindTooltip(tip, { sticky: true, direction: 'top', offset: [0, -10], className: 'tm-tip' })
    hit.on('click', () => { fromMap = true; select(item.id) })
    hit.addTo(routeLayer)
    for (const stop of item.stops) {
      const end = stop.n === 1 || stop.n === item.stops.length
      if (!isSelected) {
        L.circleMarker(point(stop.at), { pane: 'tmRoutes', className: `tm-route-stop${end ? ' is-end' : ''}${dim ? ' is-dim' : ''}`, radius: end ? 5 : 3, weight: 2, interactive: false }).addTo(routeLayer)
        continue
      }
      const badge = document.createElement('span')
      badge.className = `tm-stop${end ? ' is-end' : ''}${stop.n === activeStop.value ? ' is-on' : ''}`
      badge.textContent = String(stop.n)
      L.marker(point(stop.at), { icon: L.divIcon({ html: badge, className: 'tm-marker', iconSize: [20, 20], iconAnchor: [10, 10] }), interactive: false, keyboard: false, zIndexOffset: 15000 }).addTo(routeLayer)
    }
  }
}
function focusStop(stop: RouteStop) {
  activeStop.value = stop.n
  renderRoutes()
  if (!map) return
  if (workspace && narrow.value) showWorkspacePanel('results', true)
  nextTick(() => showAt(stop.at, Math.max(map!.getZoom(), fitZoom + 1.5)))
  const box = canvasRef.value?.getBoundingClientRect()
  if (box && !workspace && (box.bottom < 80 || box.top > window.innerHeight - 80)) canvasRef.value!.scrollIntoView({ block: 'nearest', behavior: reducedMotion ? 'instant' : 'smooth' })
}
function renderAll() {
  chooser.value?.close()
  regroup()
  renderCloseUp()
  renderPlaces()
  renderSites()
  renderAreas()
  renderRoutes()
}

function renderCloseUp() {
  if (!map) return
  const id = closeUp.value
  const show = id && !hiddenDrawings.has(id) && detail() === 'near' ? id : undefined
  if (show === shownDrawing.value) return
  drawing?.remove()
  drawing = undefined
  shownDrawing.value = show
  if (!show) return
  const { file, bounds: [west, north, east, south], alt } = closeUps[show]
  drawing = L.imageOverlay('/maps/mw4-hajin/' + file, L.latLngBounds([H - south, west], [H - north, east]), {
    pane: 'tmLocalDetail', className: 'tm-close-up tm-' + show + '-close-up', alt,
  }).addTo(map)
}

function toggleCloseUp() {
  const id = closeUp.value
  if (!id) return
  if (shownDrawing.value) hiddenDrawings.add(id)
  else hiddenDrawings.delete(id)
  renderCloseUp()
  if (!hiddenDrawings.has(id) && !shownDrawing.value) zoomTo()
}

function frameSelection() {
  if (!map) return
  const room = roomFocus.value
  if (room) {
    if (room.gridOnly) map.fitBounds(areaBounds(room), { ...framePad(), maxZoom: fitZoom + 2.5, ...animate() })
    else showAt(room.at, fitZoom + 2.25)
    return
  }
  const item = selectedRoute.value
  if (item) {
    if (!fromMap) map.fitBounds(L.latLngBounds(item.path.map(at => point(at))), { ...framePad(), maxZoom: fitZoom + 1.5, ...animate() })
    return
  }
  const at = selectedReport.value?.at || selectedPin.value?.at
  if (!at) return
  // At overview scale a district square can cover nearby local ratings.
  if (closeUp.value === 'netshin' || selectedPin.value?.layer === 'area' || (view.value === 'threat' && selectedPin.value?.threat)) {
    showAt(at, Math.max(map.getZoom(), landmarkZoom(at)))
    return
  }
  if (fromMap) {
    if (selectedPin.value && ['clinic', 'fire', 'bank'].includes(selectedPin.value.layer)) showAt(at, Math.max(map.getZoom(), fitZoom + 2.5))
    else if (inSheet.value) showAt(at, map.getZoom())
    else if (!map.getBounds().pad(-0.12).contains(point(at))) map.panTo(point(at), animate())
    return
  }
  // At overview zoom several roofs can fit beneath a single service symbol.
  const building = closeUp.value === 'b5' || selectedPin.value && ['clinic', 'fire', 'bank'].includes(selectedPin.value.layer)
  showAt(at, Math.max(map.getZoom(), fitZoom + (building ? 2.5 : 1.25)))
}
function showArea() {
  const report = selectedReport.value
  if (!map || !report) return
  if (workspace && narrow.value) showWorkspacePanel('results', true)
  if (roomFocus.value) { nextTick(frameSelection); return }
  nextTick(() => map!.fitBounds(areaBounds(report), { ...framePad(), maxZoom: fitZoom + 1.5, ...animate() }))
}
function zoomTo() {
  fromMap = false
  if (workspace && narrow.value) showWorkspacePanel('results', true)
  nextTick(frameSelection)
}

// The last selection the map made itself, so only a link reveals a hidden layer.
let ownPick: string | null = null
function select(id: string) {
  ownPick = id
  return router.replace({ query: { ...route.query, pin: id || undefined }, hash: route.hash })
}
// Focus moves to the card once it has rendered, so it never falls out of the panel.
async function pick(id: string) {
  fromMap = false
  const fromResults = choosingMatch.value
  if (workspace && narrow.value) showWorkspacePanel('results', true)
  if (selected.value !== id) await select(id)
  else nextTick(frameSelection)
  choosingMatch.value = false
  await nextTick()
  cardRef.value?.focus()
  if (fromResults && !workspace && matchMedia('(max-width: 820px)').matches) {
    document.getElementById('map')?.scrollIntoView({ block: 'start', behavior: reducedMotion ? 'instant' : 'smooth' })
  }
}
function showMatches() {
  choosingMatch.value = searching.value
  if (!choosingMatch.value) return
  layersOpen.value = false
  panelGroup.value = null
  listLayer.value = ''
  if (workspace) showWorkspacePanel('results')
  if (panelRef.value) panelRef.value.scrollTop = 0
}
function focusMatch(event: KeyboardEvent) {
  if (!choosingMatch.value) return
  const first = panelRef.value?.querySelector<HTMLButtonElement>('.tm-panel-body .tm-list button')
  if (first) { event.preventDefault(); first.focus() }
}
function dismissMatches(event: KeyboardEvent) {
  if (!choosingMatch.value) return
  event.preventDefault()
  query.value = ''
  searchRef.value?.focus()
}
function showMore() {
  showWorkspacePanel('results')
  nextTick(() => cardRef.value?.focus())
}
function pickPart(part: ThreatPart) { pick(part.pin || part.poi) }
function setView(next: 'map' | 'threat') {
  layersOpen.value = false
  router.replace({ query: { ...route.query, view: next === 'threat' ? 'threat' : undefined }, hash: route.hash })
}
function toggleLevel(level: string) {
  levelsOn.value = levelsOn.value.includes(level) ? levelsOn.value.filter(on => on !== level) : threatLevels.filter(on => on === level || levelsOn.value.includes(on))
}
function close() {
  const id = selected.value
  if (inSheet.value) panelOpen.value = false
  select('').then(() => nextTick(() => {
    const fallback = workspace && !panelOpen.value ? workspaceFiltersRef.value : searchRef.value
    ;(elements.get(id) || elements.get(groupOf.get(id) || '') || fallback)?.focus({ preventScroll: true })
  }))
}
function showDetails() {
  if (workspace) {
    showWorkspacePanel('results')
    nextTick(() => panelRef.value?.focus({ preventScroll: true }))
    return
  }
  panelRef.value?.focus({ preventScroll: true })
  panelRef.value?.scrollIntoView({ block: 'start', behavior: reducedMotion ? 'instant' : 'smooth' })
}

function showWorkspacePanel(tab: PanelTab, compact = false) {
  if (panelTab.value !== tab || !panelOpen.value) {
    if (panelRef.value) panelRef.value.scrollTop = 0
  }
  panelTab.value = tab
  panelOpen.value = true
  compactResult.value = compact
}
function hideWorkspacePanel(restoreFocus = true) {
  panelOpen.value = false
  if (restoreFocus) nextTick(() => workspaceFiltersRef.value?.focus({ preventScroll: true }))
}
function toggleWorkspaceFilters() {
  if (panelOpen.value && panelTab.value === 'filters') { hideWorkspacePanel(); return }
  showWorkspacePanel('filters')
  nextTick(() => panelRef.value?.focus({ preventScroll: true }))
}

function toggleFocus(id: string) {
  if (!focus.value && activePreset.value === id) { resetLayers(true); return }
  if (selected.value) select('')
  layersOpen.value = false
  query.value = ''
  if (panelRef.value) panelRef.value.scrollTop = 0
  focus.value = focus.value === id ? '' : id
  panelGroup.value = null
  listLayer.value = ''
  fanMember.value = ''
  if (workspace && narrow.value && focus.value && panelOpen.value) hideWorkspacePanel()
  nextTick(fit)
  announce(focus.value ? `Showing ${focusFind.value!.label.toLowerCase()}: ${quickFinds.value.find(find => find.id === id)?.count} on the map` : 'Showing your layers again')
}
// The Only pill goes away when pressed, so focus moves to the quick find it stood for.
function clearFocusFromPill(id: string) {
  toggleFocus(id)
  nextTick(() => {
    const chip = rootRef.value?.querySelector<HTMLElement>(`[data-find="${id}"]`)
    ;(chip?.getClientRects().length ? chip : workspaceFiltersRef.value)?.focus({ preventScroll: true })
  })
}
// Advanced checkboxes continue from the currently visible preset. An
// unchecked category should never turn on because a quick find was active.
function editLayers() {
  if (focusFind.value || visit.value.length) {
    enabled.value = [...activeLayers.value]
    visitLayers.value = []
    focus.value = ''
  }
  panelGroup.value = null
  fanMember.value = listLayer.value = query.value = ''
  if (selected.value || linkedLayer.value) router.replace({ query: { ...route.query, layer: undefined, pin: undefined }, hash: route.hash })
}
function isolateLayer(id: string) {
  editLayers()
  enabled.value = [id]
  visitLayers.value = []
  listLayer.value = id
  if (workspace && narrow.value) hideWorkspacePanel()
  else if (!workspace) closeLayers()
  nextTick(fit)
}
function toggleLayer(id: string) {
  editLayers()
  enabled.value = enabled.value.includes(id) ? enabled.value.filter(layer => layer !== id) : allLayerIds.filter(layer => layer === id || enabled.value.includes(layer))
}
function setSection(id: string, on: boolean) {
  editLayers()
  const layers = MAP_SECTIONS.find(section => section.id === id)!.layers
  enabled.value = on ? allLayerIds.filter(layer => layers.includes(layer) || enabled.value.includes(layer)) : enabled.value.filter(layer => !layers.includes(layer))
}
function fold(id: string) { collapsed.value = collapsed.value.includes(id) ? collapsed.value.filter(item => item !== id) : [...collapsed.value, id] }
function listFromPanel(id: string) {
  editLayers()
  if (!enabled.value.includes(id)) enabled.value = [...enabled.value, id]
  listLayer.value = id
  panelGroup.value = null
  query.value = ''
  layersOpen.value = false
  showDetails()
}
function resetLayers(fromBar = false) {
  editLayers()
  if (fromBar) {
    layersOpen.value = false
    if (workspace && narrow.value) hideWorkspacePanel()
    nextTick(fit)
  }
  visitLayers.value = []
  enabled.value = [...defaults]
}
function showForVisit(id: string) {
  if (id && !enabled.value.includes(id) && !visitLayers.value.includes(id)) visitLayers.value = [...visitLayers.value, id]
}
function hideVisit(id: string) {
  visitLayers.value = visitLayers.value.filter(layer => layer !== id)
  if (linkedLayer.value === id) router.replace({ query: { ...route.query, layer: undefined }, hash: route.hash })
}
function revealSelection() {
  const report = selectedReport.value
  if (report && focusFind.value && !inFocus(report)) focus.value = ''
  // A linked site is already included as the selection.
  if (selectedRoute.value) showForVisit('route')
}
function openLinkedLayer() {
  if (!linkedLayer.value) return
  showForVisit(linkedLayer.value)
  if (!workspace) nextTick(() => document.getElementById('map')?.scrollIntoView({ block: 'start', behavior: reducedMotion ? 'instant' : 'smooth' }))
}
let layersOpener: HTMLElement | null = null
function toggleLayers(event?: Event) {
  if (!layersOpen.value && roomFocus.value) select('')
  layersOpener = (event?.currentTarget as HTMLElement | null) || null
  layersOpen.value = !layersOpen.value
  if (layersOpen.value) nextTick(() => layersRef.value?.focus())
}
function closeLayers() {
  layersOpen.value = false
  nextTick(() => [layersOpener, layersButtonRef.value].find(button => button?.isConnected && button.getClientRects().length)?.focus({ preventScroll: true }))
}
// Leaving a group, a quick find or a panel-picked layer falls back to a linked
// layer's list; only closing that list itself drops ?layer=.
function clearList() {
  const mode = listMode.value
  if (mode === 'custom') { resetLayers(true); return }
  if (mode === 'focus') focus.value = ''
  const dropLink = mode === 'layer' && !!linkedLayer.value && (!listLayer.value || listLayer.value === linkedLayer.value)
  panelGroup.value = null
  listLayer.value = ''
  if (dropLink) router.replace({ query: { ...route.query, layer: undefined }, hash: route.hash })
}
function announce(text: string) {
  announcement.value = ''
  nextTick(() => { announcement.value = text })
}
async function copyLink() {
  const url = new URL(window.location.href)
  url.hash = workspace ? '' : 'map'
  try { await navigator.clipboard.writeText(url.href); copyMessage.value = 'Link copied.' } catch { copyMessage.value = 'Copy the address bar to share this.' }
  clearTimeout(copyTimer)
  copyTimer = setTimeout(() => { copyMessage.value = '' }, 5000)
}

function applyGestures() {
  if (!map) return
  const free = workspace || !touch.value || !narrow.value
  for (const handler of [map.dragging, map.touchZoom, map.doubleClickZoom]) free ? handler.enable() : handler.disable()
  if (wheelZoom.value && (workspace || !touch.value)) map.scrollWheelZoom.enable()
  else map.scrollWheelZoom.disable()
}
const shortLandscape = () => window.matchMedia('(max-height: 30rem) and (orientation: landscape)').matches

// A disappearing map marker can lose browser focus while filters rerender.
function onFocusOut(event: FocusEvent) {
  const left = event.target as Element | null
  setTimeout(() => {
    if (disposed || left?.isConnected) return
    const active = document.activeElement
    if (!active || active === document.body) {
      const target = workspace && !panelOpen.value ? workspaceFiltersRef.value : panelRef.value
      target?.focus({ preventScroll: true })
    }
  }, 0)
}
// Runs in the capture phase, ahead of the site-wide search's own '/' shortcut.
function onSlash(event: KeyboardEvent) {
  if (event.defaultPrevented || event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey || touch.value) return
  if (spotlightOpen.value || document.querySelector('[aria-modal="true"], dialog[open]')) return
  if ((event.target as HTMLElement | null)?.closest?.('input, textarea, select, [contenteditable="true"]')) return
  const box = rootRef.value?.getBoundingClientRect()
  if (!workspace && (!box || box.bottom < 0 || box.top > window.innerHeight)) return
  event.preventDefault()
  if (workspace) showWorkspacePanel(panelTab.value)
  nextTick(() => searchRef.value?.focus())
}
function skipToList() {
  if (workspace) { showDetails(); return }
  panelRef.value?.querySelector<HTMLElement>('.tm-panel-body button, .tm-panel-body a')?.focus()
}

function save() {
  try { localStorage.setItem(TACMAP_PREFS, JSON.stringify(prefsToSave({ layers: enabled.value, levels: levelsOn.value, grid: showGrid.value, wheel: wheelZoom.value, collapsed: collapsed.value, hideUsed: hideUsed.value }))) } catch { /* The map works without storage. */ }
}
function restore() {
  try {
    const saved = readPrefs(localStorage.getItem(TACMAP_PREFS) || 'null')
    enabled.value = saved.layers
    levelsOn.value = saved.levels
    showGrid.value = saved.grid
    wheelZoom.value = saved.wheel
    collapsed.value = saved.collapsed
    hideUsed.value = saved.hideUsed
  } catch { /* Defaults stand. */ }
}
function loadImage() {
  if (!map) return
  overlay?.off('load error')
  overlay?.remove()
  imageError.value = false
  imageLoading.value = true
  overlay = L.imageOverlay(hajinMap.image, imageBounds(), { alt: 'Hajin Tactical Map, official artwork', interactive: false })
  overlay.on('load', () => { if (!disposed) imageLoading.value = false })
  overlay.on('error', () => { if (!disposed) { imageLoading.value = false; imageError.value = true } })
  overlay.addTo(map)
  overlay.bringToBack()
}
function resize() {
  cancelAnimationFrame(frame)
  frame = requestAnimationFrame(() => {
    if (!map || disposed || !canvasRef.value) return
    const box = canvasRef.value.getBoundingClientRect()
    if (!box.width || !box.height) return
    const first = !lastWidth
    const changed = box.width !== lastWidth || box.height !== lastHeight
    lastWidth = box.width
    lastHeight = box.height
    if (!changed) return
    const untouched = Math.abs(map.getZoom() - fitZoom) < 0.05
    const center = workspace ? map.getCenter() : null
    map.invalidateSize({ pan: false, animate: false })
    measure()
    if (first && selected.value) { fromMap = false; frameSelection() }
    else if (first || untouched) map.fitBounds(imageBounds(), { padding: [8, 8], animate: false })
    else if (center) map.setView(center, map.getZoom(), { animate: false })
    updateZoom()
    renderCloseUp()
    if (regroup() || fanKey()) { renderPlaces(); renderSites() }
  })
}
function trackCursor(event: L.LeafletMouseEvent) {
  const { scale, x, y } = hajinMap.toArt
  const ox = (event.latlng.lng - x) / scale, oy = (H - event.latlng.lat - y) / scale
  cursor.value = squareOf([ox, oy]) || ''
}
function onZoomEnd() {
  updateZoom()
  renderCloseUp()
  // Groups change with the zoom; an open fan's legs do too.
  regroup()
  renderPlaces()
  renderSites()
}
function onMapClick() {
  if (layersOpen.value) { layersOpen.value = false; return }
  if (workspace && narrow.value && panelOpen.value && !inSheet.value) hideWorkspacePanel(false)
  if (fanKey()) closeFan()
}
function preserveBrowserZoom(event: WheelEvent) { if (event.ctrlKey || event.metaKey) event.stopImmediatePropagation() }
function motionChanged(event: MediaQueryListEvent) { reducedMotion = event.matches; if (map) map.options.inertia = !reducedMotion }
function pointerChanged(event: MediaQueryListEvent) { touch.value = event.matches; measureNarrow(); applyGestures(); renderAll() }
function measureNarrow() {
  const width = rootRef.value?.getBoundingClientRect().width || 0
  const next = width > 0 && (width < 736 || (workspace && touch.value && shortLandscape()))
  if (next !== narrow.value) { narrow.value = next; nextTick(applyGestures) }
}

watch(selectedId, () => {
  choosingMatch.value = searching.value && !selected.value
  map?.setMaxZoom(zoomLimit())
  updateZoom()
  if (workspace && selected.value) showWorkspacePanel('results', true)
  if (selectedId.value !== ownPick) revealSelection()
  ownPick = null
  activeStop.value = 0
  // The selected report keeps its own position even when the neighbors form a group.
  const report = selectedReport.value
  fanMember.value = report && !roomFocus.value ? report.id : ''
  if (report && panelGroup.value && !panelGroup.value.members.includes(report.id)) panelGroup.value = null
  // The card opens at the top of the panel, so bring the panel back up to it.
  if (selected.value && panelRef.value) panelRef.value.scrollTop = 0
  renderAll()
  // Wait for the side panel or phone card to move before framing the selected spot.
  const viaMap = fromMap
  fromMap = false
  if (workspace) nextTick(() => requestAnimationFrame(() => {
    if (!map || disposed) return
    map.invalidateSize({ pan: false, animate: false })
    measure()
    fromMap = viaMap
    frameSelection()
    fromMap = false
  }))
  else { fromMap = viaMap; frameSelection(); fromMap = false }
  if (selectedId.value && !selected.value) select('')
  // An old link to a renamed site moves to its current id.
  else if (selected.value && selected.value !== String(route.query.pin || '') && reportIndex.has(selected.value)) router.replace({ query: { ...route.query, pin: selected.value }, hash: route.hash })
})
watch(linkedLayer, (now, before) => {
  if (before && !now) hideVisit(before)
  openLinkedLayer()
})
watch([enabled, collapsed, hideUsed], save, { deep: true })
watch([shown, focus, hideUsed, marks], () => renderAll(), { deep: true })
watch(view, () => {
  layersOpen.value = false
  map?.setMaxZoom(zoomLimit())
  updateZoom()
  renderAll()
  if (selectedPin.value?.threat) nextTick(frameSelection)
})
watch(levelsOn, () => { renderAll(); save() })
watch(query, () => {
  if (roomFocus.value && query.value.trim()) select('')
  clearTimeout(queryTimer)
  queryTimer = setTimeout(() => {
    renderPlaces()
    renderSites()
    renderAreas()
    renderRoutes()
    if (search.value.square && map && !roomFocus.value) map.fitBounds(squareBounds(search.value.square), { ...framePad(), maxZoom: fitZoom + 1.25, ...animate() })
  }, 120)
  showMatches()
})
watch(showGrid, () => { renderGrid(); queueLabels(); save() })
watch(wheelZoom, () => { applyGestures(); save() })
onMounted(async () => {
  await nextTick()
  if (disposed || !canvasRef.value) return
  restore()
  motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  reducedMotion = motionQuery.matches
  motionQuery.addEventListener('change', motionChanged)
  pointerQuery = window.matchMedia('(pointer: coarse)')
  touch.value = pointerQuery.matches
  pointerQuery.addEventListener('change', pointerChanged)
  // Old overlay links still land on the same inline map and selected pin.
  if (!workspace && route.hash === '#full') router.replace({ query: route.query, hash: '#map' })
  revealSelection()
  showForVisit(linkedLayer.value)
  // Keep the selected site distinct from nearby groups.
  fanMember.value = roomFocus.value ? '' : selectedReport.value?.id || ''
  measureNarrow()
  if (workspace) {
    if (selected.value || linkedLayer.value) showWorkspacePanel('results', true)
    else if (!narrow.value) showWorkspacePanel('filters')
    // Leaflet needs the final docked canvas size on its first render.
    await nextTick()
    if (disposed || !canvasRef.value) return
  }
  sizeObserver = new ResizeObserver(measureNarrow)
  sizeObserver.observe(rootRef.value!)
  window.addEventListener('keydown', onSlash, { capture: true })
  if (workspace && panelRef.value) {
    sheetObserver = new ResizeObserver(() => rootRef.value?.style.setProperty('--tm-sheet-h', `${panelRef.value?.offsetHeight || 0}px`))
    sheetObserver.observe(panelRef.value)
  }
  try {
    canvasRef.value.addEventListener('wheel', preserveBrowserZoom, { capture: true, passive: true })
    // As in InteractiveMap: no zoom animation, so a route change cannot leave
    // Leaflet's transition timer running against a removed pane.
    map = L.map(canvasRef.value, { crs: L.CRS.Simple, zoomSnap: 0.25, zoomDelta: 0.5, zoomControl: false, attributionControl: false, scrollWheelZoom: wheelZoom.value, zoomAnimation: false, fadeAnimation: false, markerZoomAnimation: false, inertia: !reducedMotion, maxBounds: imageBounds().pad(0.15), maxBoundsViscosity: 0.8, bounceAtZoomLimits: false })
    map.createPane('tmLocalDetail').style.zIndex = '410'
    map.createPane('tmGrid').style.zIndex = '420'
    map.createPane('tmArea').style.zIndex = '425'
    map.createPane('tmRoutes').style.zIndex = '430'
    loadImage()
    placeLayer = L.layerGroup().addTo(map)
    siteLayer = L.layerGroup().addTo(map)
    map.on('zoomend', onZoomEnd)
    map.on('moveend resize', queueLabels)
    document.fonts.ready.then(() => { if (!disposed) queueLabels() })
    map.on('mousemove', trackCursor)
    map.on('mouseout', () => { cursor.value = '' })
    map.on('click', onMapClick)
    fit()
    applyGestures()
    renderGrid()
    renderAll()
    if (selectedId.value && !selected.value) select('')
    frameSelection()
    ready.value = true
    observer = new ResizeObserver(resize)
    observer.observe(canvasRef.value)
  } catch {
    mapError.value = true
    imageLoading.value = false
  }
})
onBeforeUnmount(() => {
  disposed = true
  cancelAnimationFrame(frame)
  clearTimeout(copyTimer)
  clearTimeout(queryTimer)
  observer?.disconnect()
  sizeObserver?.disconnect()
  motionQuery?.removeEventListener('change', motionChanged)
  pointerQuery?.removeEventListener('change', pointerChanged)
  window.removeEventListener('keydown', onSlash, { capture: true })
  sheetObserver?.disconnect()
  canvasRef.value?.removeEventListener('wheel', preserveBrowserZoom, true)
  map?.stop()
  overlay?.off('load error')
  cancelAnimationFrame(labelFrame)
  for (const layer of [placeLayer, siteLayer, gridLayer, squareLayer, areaLayer, routeLayer]) layer?.clearLayers()
  map?.remove()
  map = undefined
})

const reportSourceCount = new Set(reports.flatMap(report => report.sources)).size
const PRECISION_HELP = [
  { tier: 'approx', text: 'Approximate spot' },
  { tier: 'area', text: 'Search area' },
]
</script>

<template>
  <div
    ref="rootRef" class="tm"
    :class="{ 'tm--workspace': workspace, 'tm--panel-open': workspace && panelOpen, 'tm--threat': view === 'threat', 'tm--sheet': inSheet, 'tm--touch': touch, 'tm--narrow': narrow, 'tm--matching': choosingMatch }"
    @focusout="onFocusOut"
  >
    <Teleport defer to="#tm-workspace-tools" :disabled="!workspace">
      <div class="tm-tools">
        <label class="tm-search">
          <span class="sr-only">Search the Tac-Map</span>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.5 18a7.5 7.5 0 1 0 0-15a7.5 7.5 0 0 0 0 15z M16 16l5 5" /></svg>
          <input ref="searchRef" v-model="query" type="search" placeholder="Place, key or grid" autocomplete="off" spellcheck="false" aria-keyshortcuts="/" aria-controls="tm-results"
            @focus="showMatches" @keydown.down="focusMatch" @keydown.esc.prevent="query = ''" @keydown.enter.prevent="searchRows[0] && pick(searchRows[0].id)">
          <kbd v-if="!query && !touch" aria-hidden="true">/</kbd>
        </label>
        <div v-if="!roomFocus && (!workspace || panelTab === 'filters')" class="tm-quick map-picks" role="group" aria-label="Quick filters">
          <button type="button" class="tm-q overview" :aria-pressed="overviewActive" aria-label="Overview · reset filters" @click="resetLayers(true)">
            <DmzMapSymbol layer="overview" /><span>Overview</span>
          </button>
          <button v-for="find in primaryFinds" :key="find.id" type="button" class="tm-q" :data-find="find.id" :aria-pressed="activePreset === find.id" :title="activePreset === find.id ? 'Return to previous filters' : 'Show only ' + find.label.toLowerCase()" @click="toggleFocus(find.id)">
            <DmzMapSymbol :layer="find.held ? 'held' : find.layers[0]!" /><span>{{ find.label }}</span><small class="dmz-mono">{{ find.count }}</small>
          </button>
        </div>
        <button v-if="!workspace && !roomFocus" ref="layersButtonRef" type="button" class="tm-q tm-q--layers" :aria-controls="layersOpen ? 'tm-layers' : undefined" :aria-expanded="layersOpen" @click="toggleLayers">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 5h20M5 12h14M9 19h6"/></svg>
          {{ view === 'threat' ? 'Levels' : 'Filters' }}
          <span v-if="view === 'threat' || !overviewActive" class="dmz-mono">{{ view === 'threat' ? levelsOn.length : activeLayers.length }}</span>
        </button>
        <div v-if="view === 'map' && visit.length && !roomFocus && !focus" class="tm-visit">
          <button v-for="id in visit" :key="id" type="button" :style="{ '--tm-c': layerColor(id) }" :title="`On for this visit only; your saved layers stay as they were. Tap to hide ${hajinLayer(id)!.label.toLowerCase()}.`" @click="hideVisit(id)">
            <DmzMapSymbol :layer="id" />
            <span>{{ hajinLayer(id)!.label }}</span>
            <span class="sr-only">. Hide them</span>
            <svg class="tm-visit-x" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>
      </div>
    </Teleport>

    <div class="tm-work">
      <div class="tm-stage">
        <a class="tm-skip" href="#tm-panel" @click.prevent="skipToList">Skip to the list</a>
        <div class="tm-frame">
          <DmzMapChooser ref="chooser" zone="hajin" />
          <div ref="canvasRef" class="tm-canvas" data-detail="far" role="region" :aria-label="inlineTouch ? 'Hajin Tac-Map. Open the full map to pan and zoom.' : 'Hajin Tac-Map. Arrow keys pan, plus and minus zoom.'" :inert="imageError || mapError" />
          <DmzGridEdges v-if="ready && map && showGrid" ref="edges" :map="map" :grid="hajinMap.grid" :point="point"
            :panel="workspace && panelOpen ? panelRef : undefined" :top-first="inSheet" :single-row="inSheet"
            avoid=".tm-hud > *, .tm-controls, .tm-rating-key, .tm-only, .tm-layers-panel, .tm-glyph, .tm-tag-box, .tm-chip-in, .tm-stop, .tm-square-tag span"
            @settled="queueLabels" />
          <div class="tm-hud">
            <NuxtLink v-if="workspace" :to="guideLocation" class="tm-hud-btn tm-back" aria-label="Back to the Hajin guide">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H4m7-7l-7 7 7 7" /></svg><span>Back</span>
            </NuxtLink>
            <div class="tm-view" role="group" aria-label="AI threat overlay">
              <button type="button" :aria-pressed="view === 'map'" @click="setView('map')">Map</button>
              <button type="button" :aria-pressed="view === 'threat'" @click="setView(view === 'threat' ? 'map' : 'threat')">Threat</button>
            </div>
            <NuxtLink v-if="inlineTouch" :to="workspaceLocation" target="_blank" rel="noopener" class="tm-open-full" aria-label="Open full map in a new tab">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7" /></svg>Full map
            </NuxtLink>
            <button v-if="workspace" ref="workspaceFiltersRef" type="button" class="tm-hud-btn tm-workspace-filters" aria-controls="tm-workspace-layers" :aria-expanded="panelOpen && panelTab === 'filters'" @click="toggleWorkspaceFilters">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M7 12h10m-7 6h4" /></svg><span>Filters</span>
            </button>
            <span v-if="cursor && !touch" class="tm-cursor dmz-mono" aria-hidden="true">Square {{ cursor }}</span>
          </div>
          <div v-if="view === 'threat' && !inSheet" class="tm-rating-key" :class="{ folded: !scaleOpen }">
            <button type="button" :aria-expanded="scaleOpen" @click="scaleOpen = !scaleOpen; nextTick(queueLabels)">
              <strong>AI threat</strong><span v-if="scaleOpen"> · Can change in play. Check your HUD.</span><span v-else> · Scale</span>
              <b aria-hidden="true">{{ scaleOpen ? '−' : '+' }}</b>
            </button>
            <ol v-if="scaleOpen"><li v-for="(level, index) in threatLevels" :key="level" :data-threat="threatClass(level)" :class="{ muted: !levelsOn.includes(level) }"><b>{{ index + 1 }}</b>{{ level }}</li></ol>
            <span v-if="scaleOpen">Squares show the highest selected rating per location. Zoom for local ratings in circles.</span>
          </div>
          <div v-if="roomFocus" class="tm-only">
            <span>{{ roomFocus.gridOnly ? `Approximate · square ${roomFocus.squares?.join(' / ')}` : 'The Citadel · building only' }}</span>
            <button type="button" aria-label="Close room focus and show other sites" @click="close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg></button>
          </div>
          <div v-else-if="focusFind && workspace" class="tm-only">
            <span>{{ focusFind.id === 'mine' ? 'My keys' : focusFind.label }}</span>
            <button type="button" :aria-label="`Stop showing only ${focusFind.label.toLowerCase()}`" @click="clearFocusFromPill(focusFind.id)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg></button>
          </div>
          <div class="tm-controls" role="group" aria-label="Map controls">
            <button type="button" aria-label="Zoom in" title="Zoom in" :disabled="!ready || atMax" @click="zoomBy(0.5)">+</button>
            <button type="button" aria-label="Zoom out" title="Zoom out" :disabled="!ready || atMin" @click="zoomBy(-0.5)">−</button>
            <button type="button" aria-label="Fit the whole map" title="Fit map" :disabled="!ready" @click="fit"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" /></svg></button>
            <button type="button" aria-label="Grid squares" title="Grid squares" :aria-pressed="showGrid" @click="showGrid = !showGrid"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h16v16H4zM9.3 4v16M14.7 4v16M4 9.3h16M4 14.7h16" /></svg></button>
            <NuxtLink v-if="!workspace && !inlineTouch" :to="workspaceLocation" target="_blank" rel="noopener" aria-label="Open full map in a new tab" title="Open full map (new tab)">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7" /></svg>
            </NuxtLink>
          </div>
          <Teleport defer to="#tm-workspace-layers" :disabled="!workspace">
            <div v-if="workspace || layersOpen" id="tm-layers" :class="{ 'tm-layers-panel': !workspace }">
              <DmzTacmapLayers
                ref="layersRef" :view="view" :shown="activeLayers" :collapsed="collapsed" :levels="levelsOn" :counts="counts" :level-counts="levelCounts" :grid="showGrid" :wheel="wheelZoom" :touch="touch" :embedded="workspace"
                @toggle="toggleLayer" @only="isolateLayer" @section="setSection" @fold="fold" @list="listFromPanel" @defaults="resetLayers()" @level="toggleLevel" @all-levels="levelsOn = [...threatLevels]" @grid="showGrid = $event" @wheel="wheelZoom = $event" @close="closeLayers"
              />
            </div>
          </Teleport>
          <div v-if="imageError || mapError" class="tm-error" role="status">
            <strong>{{ mapError ? 'The map viewer could not open.' : 'The map image could not load.' }}</strong>
            <span>The list beside the map still works.</span>
            <button v-if="!mapError" type="button" class="tm-text" @click="loadImage">Try again</button>
          </div>
          <p v-else-if="imageLoading" class="tm-loading dmz-mono" role="status">Loading Tac-Map…</p>
        </div>
        <button v-if="!workspace && !choosingMatch && selectionName" type="button" class="map-to-details" aria-controls="tm-panel" @click="showDetails">
          <span>{{ selectionName }}</span> Details <ArrowDown :size="16" />
        </button>
        <div v-if="!workspace && !roomFocus && view === 'map'" class="tm-legend">
            <span v-for="item in PRECISION_HELP" :key="item.tier" class="tm-legend-tier"><i :class="`is-${item.tier}`" aria-hidden="true">{{ item.tier === 'area' ? '?' : '' }}</i>{{ item.text }}</span>
            <span class="tm-legend-tier"><b class="count-example" aria-hidden="true">3</b>Tap to see nearby sites</span>
            <span v-if="shown.includes('route')" class="tm-legend-route"><i aria-hidden="true" />Route from a video</span>
        </div>
      </div>

      <aside id="tm-panel" v-show="!workspace || panelOpen" ref="panelRef" class="tm-panel" :aria-label="workspace ? 'Tac-Map filters and results' : 'Tac-Map list and details'" tabindex="-1">
        <header v-if="workspace" v-show="!inSheet" class="tm-workspace-head">
          <div class="tm-workspace-heading">
            <h2><img src="/icons/codwiki-192.png" width="32" height="32" alt="">Hajin<span class="sr-only"> map controls</span></h2>
            <button type="button" class="tm-hud-btn tm-main-menu" aria-label="Open DMZ menu" aria-keyshortcuts="Escape" aria-haspopup="dialog" @click="openDmzMenu">DMZ menu</button>
            <button type="button" class="tm-hud-btn tm-workspace-hide" @click="hideWorkspacePanel()">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>Hide<span class="sr-only"> map panel</span>
            </button>
          </div>
          <div class="tm-seg tm-workspace-seg" role="group" aria-label="Map panel view">
            <button type="button" :aria-pressed="panelTab === 'filters'" @click="showWorkspacePanel('filters')">Filters</button>
            <button type="button" :aria-pressed="panelTab === 'results'" @click="showWorkspacePanel('results')">Results</button>
          </div>
          <div id="tm-workspace-tools" />
        </header>
        <div v-if="workspace" v-show="panelTab === 'filters'" id="tm-workspace-layers" />
        <div v-show="!workspace || panelTab === 'results'" id="tm-results" class="tm-panel-body" @keydown.esc="dismissMatches">
          <DmzTacmapCard
            v-if="selected && !choosingMatch" :id="selected" ref="cardRef" :view="view" :compact="inSheet" :copied="copyMessage" :active-stop="activeStop"
            :local-map="closeUp ? (shownDrawing ? 'close-up' : 'base') : undefined" @toggle-local-map="toggleCloseUp"
            @close="close" @select="pick" @zoom="zoomTo" @area="showArea" @copy="copyLink" @more="showMore" @stop="focusStop"
          />
          <template v-if="(!roomFocus || choosingMatch) && !inSheet">
            <template v-if="view === 'threat' && !searching && !focusFind && !linkedLayer">
              <div class="tm-results-head"><h3 class="dmz-mono">AI threat by area</h3><span class="dmz-mono">{{ threatGroups.reduce((sum, group) => sum + group.parts.length, 0) }}</span></div>
              <p v-if="!threatGroups.length" class="tm-empty">Every threat level is switched off. Turn one on under Levels.</p>
              <div v-for="group in threatGroups" :key="group.level" class="tm-tier" :data-threat="threatClass(group.level)">
                <h4 class="dmz-mono">{{ group.level }} · {{ group.parts.length }}</h4>
                <ul class="tm-list">
                  <li v-for="part in group.parts" :key="part.id">
                    <button type="button" :aria-pressed="!!part.pin && selected === part.pin" @click="pickPart(part)">
                      <DmzMapSymbol :layer="part.pin ? pinIndex.get(part.pin)!.layer : 'poi'" :place="part.poi" />
                      <span class="tm-list-text">{{ part.name }}<small>{{ part.name === placeName(part.poi) ? 'Major location' : placeName(part.poi) }} · {{ part.pin ? pinIndex.get(part.pin)!.square : 'Spot not mapped' }}</small></span>
                    </button>
                  </li>
                </ul>
              </div>
            </template>

            <template v-else-if="listMode === 'search' && search.square">
              <div class="tm-results-head"><h3 class="dmz-mono">Square {{ search.square }}</h3><span class="dmz-mono" aria-live="polite">{{ search.sourced.length + search.placeIn.length + search.pins.length }}</span></div>
              <template v-for="block in squareBlocks" :key="block.title">
                <h4 class="tm-sub dmz-mono">{{ block.title }} · {{ block.items.length }}</h4>
                <ul class="tm-list">
                  <li v-for="report in block.items" :key="report.id">
                    <button type="button" :aria-pressed="selected === report.id" :style="{ '--tm-c': layerColor(report.type) }" @click="pick(report.id)" @mouseenter="setHot(report.id)" @mouseleave="setHot('')" @focus="setHot(report.id)" @blur="setHot('')">
                      <DmzMapSymbol :layer="report.type" />
                      <span class="tm-list-text">{{ report.name }}<small>{{ reportLabel(report.type) }} · {{ rowSub(report) }}</small></span>
                      <span v-if="markOf(report)" class="tm-mark dmz-mono" :class="`is-${markOf(report)}`">{{ markOf(report) }}</span>
                    </button>
                  </li>
                </ul>
              </template>
              <template v-if="search.pins.length">
                <h4 class="tm-sub dmz-mono">Map markers · {{ search.pins.length }}</h4>
                <ul class="tm-list">
                  <li v-for="pin in search.pins" :key="pin.id">
                    <button type="button" :aria-pressed="selected === pin.id" :style="{ '--tm-c': layerColor(pin.layer) }" @click="pick(pin.id)">
                      <DmzMapSymbol :layer="pin.layer" :place="pin.id" />
                      <span class="tm-list-text">{{ pinTitle(pin) }}<small>{{ pinSub(pin) }}</small></span>
                    </button>
                  </li>
                </ul>
              </template>
            </template>

            <template v-else-if="listMode === 'search'">
              <div class="tm-results-head"><h3 class="dmz-mono">Results</h3><span class="dmz-mono" aria-live="polite">{{ searchRows.length }}</span></div>
              <p v-if="!searchRows.length" class="tm-empty">Nothing matches. Try a key name, a boss, an exfil or a square such as D7.</p>
              <ul v-else class="tm-list">
                <li v-for="row in searchRows" :key="row.kind + row.id">
                  <button v-if="row.kind === 'report'" type="button" :aria-pressed="selected === row.id" :style="{ '--tm-c': layerColor(row.report.type) }" @click="pick(row.id)" @mouseenter="setHot(row.id)" @mouseleave="setHot('')" @focus="setHot(row.id)" @blur="setHot('')">
                    <DmzMapSymbol :layer="row.report.type" />
                    <span class="tm-list-text">{{ row.report.name }}<small>{{ reportLabel(row.report.type) }} · {{ rowSub(row.report) }}</small></span>
                    <span v-if="markOf(row.report)" class="tm-mark dmz-mono" :class="`is-${markOf(row.report)}`">{{ markOf(row.report) }}</span>
                  </button>
                  <button v-else-if="row.kind === 'pin'" type="button" :aria-pressed="selected === row.id" :style="{ '--tm-c': layerColor(row.pin.layer) }" @click="pick(row.id)">
                    <DmzMapSymbol :layer="row.pin.layer" :place="row.pin.id" />
                    <span class="tm-list-text">{{ pinTitle(row.pin) }}<small>{{ pinSub(row.pin) }}</small></span>
                  </button>
                  <button v-else type="button" :aria-pressed="selected === row.id" :style="{ '--tm-c': layerColor('route') }" @click="pick(row.id)">
                    <DmzMapSymbol layer="route" />
                    <span class="tm-list-text">{{ row.route.name }}<small>Route · {{ row.route.stops.length }} stops · {{ row.route.squares.join(', ') }}</small></span>
                  </button>
                </li>
              </ul>
            </template>

            <template v-else-if="listMode !== 'default'">
              <div class="tm-results-head">
                <h3 class="dmz-mono">{{ listTitle }}</h3>
                <span class="dmz-mono" aria-live="polite">{{ listItems.length + (listRoutes ? routes.length : 0) }}</span>
              </div>
              <div class="tm-list-tools">
                <div v-if="listMode !== 'group'" class="tm-seg" role="group" aria-label="Group the list">
                  <button type="button" :aria-pressed="listBy === 'place'" @click="listBy = 'place'">By place</button>
                  <button type="button" :aria-pressed="listBy === 'square'" @click="listBy = 'square'">By square</button>
                </div>
                <button v-if="listMode === 'group' && panelGroup?.anchorPin" type="button" class="tm-text" @click="pick(panelGroup.anchorPin)">Place card</button>
                <label v-if="showsKeys" class="tm-check"><input v-model="hideUsed" type="checkbox"> Hide used</label>
                <button type="button" class="tm-text" @click="clearList">{{ listMode === 'custom' ? 'Reset filters' : listMode === 'focus' ? 'Clear filter' : 'Back to the list' }}</button>
              </div>
              <p v-if="listMode === 'focus' && focus === 'exfils'" class="tm-hint">{{ hajinLayer('exfil')!.desc }}</p>
              <ul v-if="listRoutes" class="tm-list">
                <li v-for="item in routes" :key="item.id">
                  <button type="button" :aria-pressed="selected === item.id" @click="pick(item.id)">
                    <DmzMapSymbol layer="route" />
                    <span class="tm-list-text">{{ item.name }}<small>{{ item.stops.length }} stops</small></span>
                  </button>
                </li>
              </ul>
              <p v-if="!listItems.length && !listRoutes" class="tm-empty">{{ focus === 'mine' ? 'Mark a key held on its room’s card or in the key tracker, and its room shows here.' : 'Nothing to list here.' }}</p>
              <div v-for="group in listGroupsShown" :key="group.id" class="tm-group">
                <h4 class="tm-group-head">
                  <button v-if="group.pin" type="button" class="tm-group-btn" :data-threat="threatClass(group.threat)" @click="pick(group.pin)">{{ group.name }}<span class="dmz-mono">{{ [group.square, group.threat, group.items.length].filter(Boolean).join(' · ') }}</span></button>
                  <span v-else class="tm-group-btn">{{ group.name }}<span class="dmz-mono">{{ group.items.length }}</span></span>
                </h4>
                <ul class="tm-list">
                  <li v-for="item in group.items" :key="item.id">
                    <button v-if="isReport(item)" type="button" :aria-pressed="selected === item.id" :style="{ '--tm-c': layerColor(item.type) }" @click="pick(item.id)" @mouseenter="setHot(item.id)" @mouseleave="setHot('')" @focus="setHot(item.id)" @blur="setHot('')">
                      <DmzMapSymbol :layer="item.type" />
                      <span class="tm-list-text">{{ item.name }}<small>{{ rowSub(item) }}</small></span>
                      <span v-if="markOf(item)" class="tm-mark dmz-mono" :class="`is-${markOf(item)}`">{{ markOf(item) }}</span>
                    </button>
                    <button v-else type="button" :aria-pressed="selected === item.id" :style="{ '--tm-c': layerColor(item.layer) }" @click="pick(item.id)">
                      <DmzMapSymbol :layer="item.layer" :place="item.id" />
                      <span class="tm-list-text">{{ pinTitle(item) }}<small>{{ pinSub(item) }}</small></span>
                    </button>
                  </li>
                </ul>
              </div>
            </template>

            <template v-else>
              <template v-if="routes.length">
                <div class="tm-results-head"><h3 class="dmz-mono">Routes</h3><span class="dmz-mono">{{ routes.length }}</span></div>
                <ul class="tm-list">
                  <li v-for="item in routes" :key="item.id">
                    <button type="button" :aria-pressed="selected === item.id" :style="{ '--tm-c': layerColor('route') }" @click="pick(item.id)">
                      <DmzMapSymbol layer="route" />
                      <span class="tm-list-text">{{ item.name }}<small>{{ item.stops.length }} stops · {{ item.stops[0]!.square }} to {{ item.stops.at(-1)!.square }}</small></span>
                    </button>
                  </li>
                </ul>
              </template>
              <div class="tm-results-head"><h3 class="dmz-mono">Major locations</h3><span class="dmz-mono">{{ majors.length }}</span></div>
              <ul class="tm-list">
                <li v-for="pin in majors" :key="pin.id">
                  <button type="button" :aria-pressed="selected === pin.id" @click="pick(pin.id)">
                    <DmzMapSymbol layer="poi" :place="pin.id" />
                    <span class="tm-list-text">{{ pin.name }}<small>{{ pin.square }} · {{ pin.threat }} · {{ inPlace(pin) }} reported</small></span>
                  </button>
                </li>
              </ul>
            </template>
          </template>
        </div>
      </aside>
    </div>
    <p class="sr-only" aria-live="polite">{{ announcement }}</p>

    <Teleport defer to="#tm-workspace-layers" :disabled="!workspace">
      <details class="tm-credits">
        <summary>Map sources and credits</summary>
        <ul>
          <li v-for="source in [...hajinMap.sources, ...Object.values(hajinBuildingSources)]" :key="source.url"><a :href="source.url" target="_blank" rel="noopener noreferrer">{{ source.label }}<span class="sr-only"> (opens in a new tab)</span></a><template v-if="'note' in source && source.note"> · {{ source.note }}</template></li>
        </ul>
        <p>Reviewed {{ HAJIN_MAP_CHECKED }}. Buildings use the roof or footprint. The fitted grid can differ from the game near a line. AI ratings come from Activision’s Deep Dive.</p>
        <p>Site cards credit {{ reportSourceCount }} sources. Of the reports, {{ tiers.pinned }} identify buildings or compounds, {{ tiers.approx }} give approximate spots and {{ tiers.area }} cover a place or square.</p>
        <p>Viewer by CodWiki, built with <a href="https://leafletjs.com" target="_blank" rel="noopener noreferrer">Leaflet</a>.</p>
      </details>
    </Teleport>
  </div>
</template>

<style scoped>
.tm { font-family: system-ui, sans-serif; font-variation-settings: normal; --tm-route: #ff7ac6; --tm-low: #a9b39a; --tm-medium: #d8c47c; --tm-high: #e8a04f; --tm-critical: #ef7a5a; --tm-extreme: #ff5468; --tm-report: var(--dz-accent); --tm-loot: #d79cff; container-type: inline-size; color: var(--dz-ink); }
.tm p, .tm li { margin: 0; max-width: none; font-size: inherit; color: inherit; }
.tm svg { fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
.tm :deep([data-threat='low']) { --tm-t: var(--tm-low); }
.tm :deep([data-threat='medium']) { --tm-t: var(--tm-medium); }
.tm :deep([data-threat='high']) { --tm-t: var(--tm-high); }
.tm :deep([data-threat='critical']) { --tm-t: var(--tm-critical); }
.tm :deep([data-threat='extreme']) { --tm-t: var(--tm-extreme); }

/* Tools: search, then one row of quick finds ending in Layers. */
.tm-tools { display: grid; gap: 0.625rem; margin-bottom: 0.75rem; }
.tm-search { min-width: 0; display: flex; align-items: center; gap: 0.625rem; min-height: 3rem; padding: 0 1.125rem; border: 1px solid var(--dz-line-strong); border-radius: 999px; background: rgba(14, 16, 15, 0.6); }
.tm-search:focus-within { border-color: var(--dz-ink); }
.tm-search svg { flex: none; width: 1.125rem; height: 1.125rem; stroke: var(--dz-muted); stroke-width: 2; }
.tm-search input { flex: 1; min-width: 0; height: 2.75rem; border: 0; background: transparent; color: var(--dz-ink); font: inherit; font-size: 1.0625rem; outline: none; }
.tm-search input::placeholder { color: #9a9b8f; }
.tm-quick { display: flex; flex-wrap: wrap; gap: 0.375rem; }
.tm-q { flex: none; display: inline-flex; align-items: center; gap: 0.3rem; min-height: 2.75rem; padding: 0 0.52rem; border: 1px solid var(--dz-line-strong); border-radius: 999px; background: rgba(14, 16, 15, 0.6); color: var(--dz-ink); font: inherit; font-size: 0.925rem; font-weight: 600; white-space: nowrap; cursor: pointer; }
.tm-q svg { width: 1.05rem; height: 1.05rem; color: var(--tm-c, var(--dz-ink)); }
.tm-q .dmz-mono { font-size: 0.8rem; font-weight: 500; color: var(--dz-muted); }
.tm-q:hover { background: rgba(233, 230, 214, 0.1); }
.tm-q[aria-pressed='true'] { border-color: var(--tm-c); background: color-mix(in srgb, var(--tm-c) 22%, rgba(14, 16, 15, 0.8)); }
.tm-q[aria-pressed='true'] .dmz-mono { color: var(--dz-ink); }
.tm-q:disabled { opacity: 0.45; cursor: default; }
.tm-q--layers { margin-left: auto; }
.tm-q--layers[aria-expanded='true'] { border-color: var(--dz-ink); background: rgba(233, 230, 214, 0.14); }
.tm-q--layers .dmz-mono { color: var(--dz-teal); }
.tm-visit { display: flex; flex-wrap: wrap; gap: 0.375rem; }
.tm-visit button { display: inline-flex; align-items: center; gap: 0.45rem; max-width: 100%; min-height: 2.75rem; padding: 0 0.75rem 0 0.625rem; border: 1px solid var(--tm-c, var(--tm-report)); border-radius: 999px; background: color-mix(in srgb, var(--tm-c, var(--tm-report)) 12%, transparent); color: var(--dz-ink); font: inherit; font-size: 0.9rem; font-weight: 600; text-align: left; cursor: pointer; }
.tm-visit svg { flex: none; width: 1rem; height: 1rem; color: var(--tm-c, var(--dz-ink)); }
.tm-visit .tm-visit-x { color: var(--dz-muted); }

/* Workspace */
.tm-work { display: grid; grid-template-columns: minmax(0, 1fr) 21rem; gap: 1rem; align-items: start; }
.tm-stage { position: relative; min-width: 0; }
.tm-skip { position: absolute; z-index: 900; top: 0.5rem; left: 50%; transform: translateX(-50%); padding: 0.5rem 1rem; border-radius: 999px; background: var(--dz-ink); color: var(--dz-bg); font-weight: 700; text-decoration: none; }
.tm-skip:not(:focus) { width: 1px; height: 1px; padding: 0; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.tm-frame { position: relative; isolation: isolate; overflow: hidden; border: 1px solid var(--dz-line-strong); border-radius: 18px; background: #0b0d0c; }
.tm-canvas { width: 100%; height: clamp(26rem, 72svh, 44rem); background: #0b0d0c; outline: none; }
.tm-canvas:focus-visible { box-shadow: inset 0 0 0 2px var(--dz-ink); }
.tm-controls { position: absolute; z-index: 800; top: 0.75rem; right: 0.75rem; display: flex; flex-direction: column; gap: 0.25rem; }
.tm-controls :is(button, a) { display: grid; text-decoration: none; place-items: center; width: 2.75rem; height: 2.75rem; border: 1px solid var(--dz-line-strong); border-radius: 10px; background: rgba(11, 13, 12, 0.82); color: var(--dz-ink); font: inherit; font-size: 1.375rem; line-height: 1; cursor: pointer; }
.tm-controls :is(button, a) svg { width: 1.25rem; height: 1.25rem; }
.tm-controls :is(button, a):hover:not(:disabled) { background: rgba(40, 46, 44, 0.92); }
.tm-controls button:disabled { opacity: 0.4; cursor: default; }
.tm-controls button[aria-pressed='true'] { border-color: var(--dz-teal); color: var(--dz-teal); }
.tm-hud { position: absolute; z-index: 800; top: 0.75rem; left: 0.75rem; right: 4.25rem; display: flex; flex-wrap: wrap; align-items: center; gap: 0.375rem; pointer-events: none; }
.tm-hud > * { pointer-events: auto; }
.tm-hud-btn { display: inline-flex; align-items: center; gap: 0.35rem; min-height: 2.75rem; padding: 0 0.875rem; border: 1px solid var(--dz-line-strong); border-radius: 11px; background: rgba(11, 13, 12, 0.88); color: var(--dz-ink); font: inherit; font-size: 0.8rem; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; cursor: pointer; }
.tm-hud-btn svg { width: 1.1rem; height: 1.1rem; }
.tm-hud-btn[aria-expanded='true'] { border-color: var(--dz-ink); background: rgba(40, 46, 44, 0.95); }
.tm-view { display: inline-flex; gap: 2px; padding: 3px; border: 1px solid var(--dz-line-strong); border-radius: 11px; background: rgba(11, 13, 12, 0.88); }
.tm-view button { min-height: 2.5rem; padding: 0 0.875rem; border: 0; border-radius: 8px; background: none; color: var(--dz-muted); font: inherit; font-size: 0.8rem; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; cursor: pointer; }
.tm-view button:hover { color: var(--dz-ink); }
.tm-view button[aria-pressed='true'] { background: var(--dz-ink); color: var(--dz-bg); }
.tm-cursor { padding: 0.3rem 0.6rem; border: 1px solid var(--dz-line); background: rgba(11, 13, 12, 0.8); color: var(--dz-teal); font-size: 0.6875rem; letter-spacing: 0.1em; text-transform: uppercase; pointer-events: none !important; }
.tm-only { position: absolute; z-index: 810; left: 50%; bottom: 0.75rem; transform: translateX(-50%); display: inline-flex; align-items: center; gap: 0.25rem; padding: 0.25rem 0.25rem 0.25rem 0.875rem; border: 1px solid var(--dz-accent); border-radius: 999px; background: rgba(11, 13, 12, 0.92); color: var(--dz-ink); font-size: 0.875rem; font-weight: 700; white-space: nowrap; }
.tm-only button { display: grid; place-items: center; width: 2.25rem; height: 2.25rem; border: 0; border-radius: 50%; background: none; color: var(--dz-ink); cursor: pointer; }
.tm-only button:hover { background: rgba(233, 230, 214, 0.12); }
.tm-only svg { width: 1rem; height: 1rem; }
.tm-open-full { display: inline-flex; align-items: center; gap: .35rem; min-height: 2.75rem; padding: 0 .65rem; margin-left: auto; border-radius: .35rem; background: var(--dz-ink); color: var(--dz-bg); font-weight: 700; white-space: nowrap; }
@media (max-width: 365px) {
  .tm-hud:has(.tm-open-full) .tm-view button { padding-inline: .5rem; }
  .tm-hud .tm-open-full { padding: 0 .42rem; gap: .23rem; }
}
.dmz .tm-open-full, .dmz .tm-open-full:hover { color: var(--dz-bg); text-decoration: none; }
.tm-open-full svg { width: 1.1rem; height: 1.1rem; }
.tm-layers-panel { position: absolute; z-index: 850; top: 0.5rem; right: 4rem; width: min(23rem, calc(100% - 4.75rem)); max-height: calc(100% - 1rem); overflow: auto; border: 1px solid var(--dz-line-strong); border-radius: var(--map-edge); background: var(--fg-card); box-shadow: 0 8px 28px #000b; scrollbar-width: thin; }
.tm-loading { position: absolute; z-index: 700; top: 50%; left: 50%; transform: translate(-50%, -50%); padding: 0.5rem 0.875rem; background: rgba(11, 13, 12, 0.85); border: 1px solid var(--dz-line); font-size: 0.75rem !important; letter-spacing: 0.1em; text-transform: uppercase; }
.tm-error { position: absolute; inset: 0; z-index: 900; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0.625rem; padding: 2rem; background: #111413; text-align: center; }
.tm-error span { color: var(--dz-muted); }
.tm-legend { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem 1.25rem; margin-top: 0.625rem; color: var(--dz-muted); font-size: 0.85rem; }
.tm-legend-tier { display: inline-flex; align-items: center; gap: 0.45rem; }
.tm-legend-tier i { display: inline-grid; place-items: center; width: 1rem; height: 1rem; border: 1.5px solid #f4f8ff; color: #f4f8ff; border-radius: 50%; font: 720 .77rem/1 var(--fg-body); }
.tm-legend-tier i.is-approx { border-style: dashed; }
.tm-legend-route { display: inline-flex; align-items: center; gap: 0.4rem; }
.tm-legend-route i { width: 1.4rem; height: 4px; border-radius: 2px; background: var(--tm-route); box-shadow: 0 0 0 1.5px #0b0d0c; }

/* Panel: the card on top, then the list. */
.tm-panel { min-width: 0; max-height: calc(clamp(26rem, 72svh, 44rem) + 0.5rem); overflow: auto; border: 1px solid var(--dz-line); border-radius: 18px; background: rgba(20, 24, 23, 0.82); outline: none; scrollbar-width: thin; scrollbar-color: var(--dz-line-strong) transparent; }
.tm-results-head { display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; padding: 0.875rem 1.125rem 0.375rem; }
.tm-results-head h3 { margin: 0; font-size: 0.75rem; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: var(--dz-teal); }
.tm-results-head span { font-size: 0.75rem; color: var(--dz-muted); }
.tm-sub { margin: 0.5rem 1.125rem 0.125rem; font-size: 0.6875rem; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: var(--dz-muted); }
.tm-list-tools { display: flex; flex-wrap: wrap; align-items: center; gap: 0.25rem 0.75rem; padding: 0 1.125rem 0.375rem; }
.tm-seg { display: inline-flex; gap: 2px; padding: 2px; border: 1px solid var(--dz-line-strong); border-radius: 9px; }
.tm-seg button { min-height: 2.25rem; padding: 0 0.625rem; border: 0; border-radius: 7px; background: none; color: var(--dz-muted); font: inherit; font-size: 0.8rem; font-weight: 600; cursor: pointer; }
.tm-seg button[aria-pressed='true'] { background: rgba(233, 230, 214, 0.16); color: var(--dz-ink); }
.tm-check { display: inline-flex; align-items: center; gap: 0.4rem; min-height: 2.5rem; font-size: 0.875rem; cursor: pointer; }
.tm-check input { width: 1rem; height: 1rem; accent-color: var(--dz-teal); }
.tm-hint { padding: 0 1.125rem 0.375rem; font-size: 0.85rem !important; color: var(--dz-muted) !important; }
.tm-empty { padding: 0.25rem 1.125rem 1rem; color: var(--dz-muted) !important; font-size: 0.925rem !important; }
.tm-group-head { margin: 0.375rem 0.5rem 0; }
.tm-group-btn { display: flex; align-items: baseline; justify-content: space-between; gap: 0.5rem; width: 100%; min-height: 2.25rem; padding: 0.25rem 0.625rem; border: 0; border-left: 2px solid var(--tm-t, var(--dz-line-strong)); background: none; color: var(--dz-ink); font: inherit; font-size: 0.8rem; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; text-align: left; cursor: pointer; }
.tm-group-btn .dmz-mono { font-size: 0.68rem; font-weight: 500; color: var(--dz-muted); }
span.tm-group-btn { cursor: default; }
.tm-list { list-style: none; margin: 0; padding: 0 0.5rem 0.5rem; }
.tm-list button { display: flex; align-items: center; gap: 0.625rem; width: 100%; min-height: 3.25rem; padding: 0.45rem 0.625rem; border: 1px solid transparent; border-radius: 10px; background: none; color: var(--dz-ink); font: inherit; font-size: 0.975rem; line-height: 1.25; text-align: left; cursor: pointer; }
.tm-list button:hover { background: rgba(233, 230, 214, 0.07); }
.tm-list button[aria-pressed='true'] { border-color: var(--dz-line-strong); background: rgba(233, 230, 214, 0.12); }
.tm-list small { display: block; margin-top: 0.15rem; font-size: 0.8rem; color: var(--dz-muted); }
.tm-list-text { flex: 1; min-width: 0; }
.tm-mark { flex: none; padding: 0.1rem 0.4rem; border-radius: 999px; font-size: 0.62rem; letter-spacing: 0.08em; text-transform: uppercase; }
.tm-mark.is-held { background: var(--dz-green); color: #0b0d0c; }
.tm-mark.is-used { border: 1px solid var(--dz-line-strong); color: var(--dz-muted); }
.tm-tier h4 { margin: 0.5rem 1.125rem 0.125rem; font-size: 0.6875rem; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: var(--tm-t); }
.tm-text { min-height: 2.25rem; padding: 0 0.125rem; border: 0; background: none; color: var(--dz-ink); font: inherit; font-size: 0.875rem; text-decoration: underline; text-underline-offset: 0.2em; cursor: pointer; }

.tm-credits { margin-top: 0.875rem; color: var(--dz-muted); font-size: 0.875rem; }
.tm-credits summary { min-height: 2.25rem; cursor: pointer; }
.tm-credits ul { margin: 0.25rem 0 0.5rem; padding-left: 1.1rem; display: grid; gap: 0.3rem; }
.tm-credits p { max-width: 46rem; font-size: 0.875rem !important; color: var(--dz-muted) !important; }
.tm-credits a { color: var(--dz-ink); text-underline-offset: 0.2em; }
.tm :is(button, input, a, summary):focus-visible { outline: 2px solid var(--dz-ink); outline-offset: 2px; }

.tm--workspace .tm-credits { margin: 0.875rem; padding-top: 0.75rem; border-top: 1px solid var(--dz-line); }
/* Leaflet content */
.tm :deep(.leaflet-container) { background: #0b0d0c; font: inherit; }
.tm :deep(.leaflet-image-layer) { max-width: none !important; max-height: none !important; margin: 0 !important; border-radius: 0 !important; cursor: grab; }
.tm :deep(.tm-grid-line) { stroke: rgba(159, 216, 207, 0.32); }
.tm :deep(.tm-square) { stroke: var(--dz-accent); fill: var(--dz-accent); }
.tm :deep(.tm-square-tag) { pointer-events: none; }
.tm :deep(.tm-square-tag span) { display: inline-block; padding: 1px 6px; border-radius: 4px; background: var(--dz-accent); color: #15120a; font: 700 11px/1.5 system-ui, sans-serif; white-space: nowrap; }
.tm :deep(.tm-area) { stroke: var(--dz-accent); stroke-opacity: 0.95; fill: var(--dz-accent); fill-opacity: 0.1; }
.tm :deep(.tm-route) { stroke: var(--tm-route); stroke-linecap: round; stroke-linejoin: round; }
.tm :deep(.tm-route.is-on) { filter: drop-shadow(0 0 4px rgba(255, 122, 198, 0.6)); }
.tm :deep(.tm-route-casing) { stroke: #0b0d0c; stroke-opacity: 0.75; stroke-linecap: round; stroke-linejoin: round; }
.tm :deep(.tm-route-hit) { stroke: #000; cursor: pointer; }
.tm :deep(.tm-route-stop) { stroke: #0b0d0c; fill: var(--tm-route); fill-opacity: 1; }
.tm :deep(.tm-route-stop.is-end) { fill: #0b0d0c; stroke: var(--tm-route); stroke-width: 2.5; }
.tm :deep(:is(.tm-route, .tm-route-casing, .tm-route-stop).is-dim) { opacity: 0.3; }
.tm :deep(.tm-stop) { display: grid; place-items: center; width: 20px; height: 20px; border-radius: 50%; background: var(--tm-route); color: #1a0b14; font: 800 11px/1 system-ui, sans-serif; box-shadow: 0 0 0 1.5px #0b0d0c, 0 1px 4px #000c; }
.tm :deep(.tm-stop.is-end) { background: #0b0d0c; color: var(--tm-route); box-shadow: 0 0 0 2px var(--tm-route), 0 1px 4px #000c; }
.tm :deep(.tm-stop.is-on) { box-shadow: 0 0 0 2px #0b0d0c, 0 0 0 4px #f7f5ea, 0 0 14px rgba(247, 245, 234, 0.55); }
.tm :deep(.tm-marker) { background: none; border: 0; outline: none; }
.tm :deep(.tm-marker.is-faded) { opacity: 0.35; }
/* Marker outlines are independent of the underlying photo or threat overlay. */
.tm :deep(.tm-marker.leaflet-interactive) { pointer-events: none; }
.tm :deep(.tm-pin), .tm :deep(.tm-tag), .tm :deep(.tm-chip-in) {
  position: relative; display: grid; place-items: center; width: 30px; height: 30px;
  color: var(--tm-c, var(--dz-ink)); cursor: pointer; pointer-events: auto;
}
.tm :deep(.tm-glyph), .tm :deep(.tm-tag-box) {
  display: grid; place-items: center; width: 29px; height: 29px; border-radius: 50%;
}
.tm :deep(.tm-marker .map-badge) { display: block; width: 100%; height: 100%; filter: drop-shadow(0 1px 2px #000b); }
.tm :deep(.tm-pin--poi:not(.tm-rating) .tm-glyph) { width: 32px; height: 32px; }
@container (max-width: 31rem) {
  .tm :deep(.tm-pin--poi:not(.tm-rating) .tm-glyph) { width: 26px; height: 26px; }
  .tm :deep(.tm-pin:not(.tm-rating,.tm-pin--poi) .tm-glyph) { width: 24px; height: 24px; }
}
.tm :deep(.tm-pin--fortress .tm-glyph), .tm :deep(.tm-pin--area .tm-glyph) { width: 26px; height: 26px; }
.tm :deep(.tm-pin--compound:not(.tm-rating) .tm-glyph) { width: 25px; height: 25px; color: #151a1f; background: #d6d999; border: 2px solid #12161d; border-radius: 4px; font: 800 13px/1 var(--fg-body); }
.tm :deep(.tm-label) { position: absolute; visibility: inherit; padding: 3px 6px; white-space: nowrap; background: #0b1016e8; color: #f9fbff; font: 640 12px/1.3 var(--fg-body); border-radius: 3px; box-shadow: 0 1px 3px #0008; }
.tm :deep(.tm-pin--poi .tm-label) { border: 1px solid #a3b1bb77; }
.tm :deep(.tm-pin--area .tm-label) { font-size: 11px; }
.tm :deep(.is-on .tm-label) {
  width: max-content; max-width: min(14rem, 59cqi); white-space: normal; text-align: center; text-wrap: balance;
  background: #f4f8ff; color: #10161c; text-shadow: none; font-size: .8rem; font-weight: 720; padding: 3px 6px;
}
.tm :deep(.tm-marker:is(:focus-visible,:hover) :is(.tm-glyph,.tm-tag-box,.tm-chip-in)),
.tm :deep(.tm-marker .is-on :is(.tm-glyph,.tm-tag-box)), .tm :deep(.is-hot :is(.tm-chip-in, .tm-tag-box)) {
  outline: 2px solid white; outline-offset: 1px; box-shadow: 0 0 0 4px #0d131cbd;
}
.tm :deep(.tm-tag.is-approx:not(.is-on) .tm-tag-box) { outline: 1.5px dashed #f1f7ff; outline-offset: 0; box-shadow: 0 0 0 2px #0a111a; }
.tm :deep(.tm-tag.is-area .tm-tag-box::after) {
  content: '?'; position: absolute; bottom: -2px; left: -3px; color: #fff; background: #151b23; border: 1px solid white;
  border-radius: 50%; display: grid; place-items: center; width: 13px; height: 13px; font: 750 11px/1 var(--fg-body);
}
.tm :deep(.tm-pin.is-dim), .tm :deep(.tm-tag.is-dim), .tm :deep(.tm-chip-m.is-dim) { opacity: .28; }
.tm :deep(.tm-leader) {
  position: absolute; height: 2px; transform-origin: 0 50%;
  background: white; box-shadow: 0 0 0 1px #0d1015bf; pointer-events: none;
}
.tm :deep(.tm-leader::before) { content: ''; position: absolute; left: -3px; top: -2px; width: 6px; height: 6px; border-radius: 50%; background: #fff; box-shadow: 0 0 0 1px #111; }
.tm :deep(.tm-marker--chip), .tm :deep(.tm-marker--fan) { overflow: visible; }
.tm :deep(.tm-chip-m) { position: absolute; left: 0; top: 0; transform: translate(-50%, -50%); }
.tm :deep(.tm-chip-in) { display: flex; width: max-content; min-width: 30px; border-radius: 20px; }
.tm :deep(.tm-chip-in .map-badge) { width: 29px; height: 29px; }
.tm :deep(.tm-chip-in:has(.map-badge + .map-badge) .map-badge) { width: 25px; height: 25px; }
.tm :deep(.tm-chip-in .map-badge + .map-badge) { margin-left: -4px; }
.tm :deep(.tm-group-count) {
  position: absolute; z-index: 2; top: -7px; right: -8px; padding: 1px 3px; min-width: 18px; border-radius: 10px; text-align: center;
  background: #fff; color: #0b1017; font: 800 11px/14px var(--fg-body); box-shadow: 0 0 0 1.5px #0b1017;
}
.tm :deep(.tm-chip-m.is-open .tm-chip-in), .tm :deep(.tm-tag--more .tm-tag-box) { background: #fff; border: 2px solid #0b0d0c; color: #0b0d0c; font: 750 12px/1 var(--fg-body); }
.tm :deep(.tm-chip-m.is-open .tm-chip-in svg) { margin: auto; width: 17px; height: 17px; fill: none; stroke: currentColor; stroke-width: 3; }
.tm :deep(.tm-tag.is-used) { opacity: 0.45; }
.tm :deep(.tm-tag.is-used::before) { content: '✓'; position: absolute; z-index: 1; right: -6px; top: -6px; display: grid; place-items: center; width: 13px; height: 13px; border-radius: 50%; background: #e9e6d6; color: #0b0d0c; font: 900 9px/1 system-ui, sans-serif; }
.tm :deep(.tm-tag.is-held::before) { content: ''; position: absolute; z-index: 1; right: -4px; top: -4px; width: 10px; height: 10px; border-radius: 50%; background: var(--dz-green); box-shadow: 0 0 0 2px #0b0d0c; }
/* The fan: members on rings, each with a leg to its own spot. */
.tm :deep(.tm-fan-slot) { position: absolute; left: 0; top: 0; width: 0; height: 0; }
.tm :deep(.tm-fan-slot > .tm-tag) { position: absolute; left: -15px; top: -15px; }
.tm :deep(.tm-leg) { position: absolute; left: 0; top: -1px; height: 0; border-top: 2px solid rgba(247, 245, 234, 0.85); transform-origin: 0 50%; pointer-events: none; filter: drop-shadow(0 0 1px #000); }
.tm :deep(.tm-leg.is-approx), .tm :deep(.tm-leg.is-area) { border-top-style: dotted; }
.tm :deep(.tm-fan-dot) { stroke: #0b0d0c; fill: #e9e6d6; fill-opacity: 1; }
.tm :deep(.tm-tip) { padding: 0.3rem 0.55rem; border: 1px solid var(--dz-line-strong); border-radius: 6px; background: rgba(11, 13, 12, 0.94); box-shadow: 0 2px 6px #0007; color: var(--dz-ink); font-size: 12.5px; font-weight: 500; line-height: 1.4; max-width: min(17rem, 64vw); white-space: normal; }
.tm :deep(.tm-tip::before) { display: none; }
/* A distant symbol still shows the same icon as its filter. */
.tm :deep([data-detail='far'] .tm-pin:is(.tm-pin--area, .tm-pin--compound, .tm-pin--fortress) .tm-label) { display: none; }
.tm :deep([data-detail='far'] .tm-stop) { width: 16px; height: 16px; font-size: 9.5px; }
.tm :deep([data-detail='far'] .tm-pin--poi .tm-label) { font-size: 11px; padding: 0 4px; }
.tm :deep([data-detail='mid'] .tm-pin--area .tm-label) { display: none; }
.tm :deep([data-detail] .tm-pin.is-on .tm-label) { display: block; }

/* Narrow: the panel moves under the map. */
@container (max-width: 46rem) {
  .tm-work { grid-template-columns: minmax(0, 1fr); }
  .tm-panel { max-height: none; scroll-margin-top: 1rem; }
  .tm-list { max-height: 26rem; overflow: auto; }
  .tm-canvas { height: min(60svh, 34rem); }
  .tm-quick { flex-wrap: nowrap; overflow-x: auto; padding: 0 0.25rem 0.25rem; margin: 0 -0.25rem; scrollbar-width: none; }
  .tm-q--layers { margin-left: 0; }
  .tm-search { padding: 0 0.875rem; }
  .tm-search input { font-size: 1rem; }
  .tm-layers-panel { inset: 0; width: auto; max-height: none; border-radius: 0; border: 0; }
  .tm-legend { font-size: 0.8rem; gap: 0.375rem 1rem; }
}
/* Inline touch scrolling never takes map drags; the map-only tab does. */
.tm--touch.tm--narrow:not(.tm--workspace) .tm-canvas { touch-action: pan-y; }

/* The dedicated tab uses the browser viewport, not the Fullscreen API. */
.tm--workspace { height: 100%; overflow: hidden; overscroll-behavior: contain; }
.tm--workspace .tm-work { height: 100%; grid-template-columns: minmax(0, 1fr); grid-template-rows: minmax(0, 1fr); gap: 0; align-items: stretch; }
.tm--workspace.tm--panel-open:not(.tm--narrow) .tm-work { grid-template-columns: minmax(0, 1fr) clamp(18rem, 26vw, 23rem); }
.tm--workspace .tm-stage, .tm--workspace .tm-canvas { height: 100%; }
.tm--workspace .tm-frame { height: 100%; border: 0; border-radius: 0; }
.tm--workspace .tm-hud { top: max(0.625rem, env(safe-area-inset-top)); left: max(0.625rem, env(safe-area-inset-left)); right: calc(3.75rem + env(safe-area-inset-right)); }
.tm--workspace .tm-controls { top: max(0.625rem, env(safe-area-inset-top)); right: max(0.625rem, env(safe-area-inset-right)); }
.tm--workspace .tm-only { bottom: max(0.75rem, env(safe-area-inset-bottom)); }
.tm--workspace .tm-error { z-index: 770; }
.tm-back { text-decoration: none; }
.tm--workspace .tm-panel { font-family: var(--fg-body); height: 100%; max-height: none; border: 0; border-left: 1px solid var(--dz-line); border-radius: 0; background: var(--fg-card); overscroll-behavior: contain; padding-bottom: env(safe-area-inset-bottom); }
.tm-workspace-head { position: sticky; top: 0; z-index: 2; display: grid; gap: 0.625rem; padding: max(0.875rem, env(safe-area-inset-top)) 0.875rem 0.875rem; border-bottom: 1px solid var(--dz-line); background: var(--fg-card); }
.tm-workspace-heading { display: flex; justify-content: space-between; align-items: center; gap: 0.5rem; }
.tm-main-menu { margin-left: auto; white-space: nowrap; font: 650 .9rem/1.2 system-ui, sans-serif; }
.tm-workspace-heading h2 { margin: 0; color: var(--dz-ink); font-size: 1.15rem; font-weight: 700; line-height: 1.25; }
.tm-workspace-hide { flex: none; }
.tm-workspace-seg { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); }
.tm-workspace-seg button { min-height: 2.75rem; }
.tm--workspace .tm-tools { margin: 0; gap: 0.5rem; }
.tm--workspace .tm-search { padding: 0 0.75rem; }
.tm--workspace .tm-search input { font-size: 1rem; }
.tm--workspace .tm-quick { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: .3rem; margin: 0; padding: 0; }
.tm--workspace .tm-quick .tm-q { display: flex; flex-direction: column; align-items: center; gap: .1rem; min-height: 3.8rem; font-size: .76rem; padding: .25rem 0 .4rem; position: relative; }
.tm--workspace .tm-quick .tm-q small { font-size: .69rem; }
.tm--workspace .tm-quick .tm-q[data-find="fires"] span { white-space: normal; }
.tm--workspace .tm-q { padding-inline: 0.625rem; }
.tm--workspace .tm-list { max-height: none; overflow: visible; }

/* At narrow widths the filters come from the side without shrinking the map. */
.tm--workspace.tm--narrow .tm-panel { position: absolute; z-index: 905; inset-block: 0; right: 0; width: min(22rem, calc(100% - 3rem)); padding-right: env(safe-area-inset-right); box-shadow: -8px 0 28px #0009; }
.tm--workspace.tm--narrow .tm-hud-btn { min-height: 2.75rem; padding-inline: 0.625rem; }
.tm--workspace.tm--narrow .tm-view button { padding-inline: 0.625rem; }
@media (max-height: 28rem), (max-width: 360px) { .tm-workspace-head { position: relative; } }
/* A picked location opens a compact bottom card instead, keeping the spot visible. */
.tm--workspace.tm--sheet .tm-panel { inset: auto 0 0; width: 100%; height: auto; max-height: min(19rem, 46dvh); padding-inline: env(safe-area-inset-left) env(safe-area-inset-right); border: 0; border-top: 1px solid var(--dz-line-strong); border-radius: 16px 16px 0 0; box-shadow: 0 -8px 28px #0009; }
.tm--sheet .tm-controls { top: auto; bottom: calc(var(--tm-sheet-h, 0px) + 0.75rem); flex-direction: row; }
.tm--sheet .tm-hud { right: max(0.625rem, env(safe-area-inset-right)); }
.tm--workspace.tm--sheet .tm-only { top: calc(max(0.625rem, env(safe-area-inset-top)) + 3.75rem); bottom: auto; }

/* Keep the selected roof visible beneath a short leader. The ring ends at
   the registered point. A dashed outline indicates an approximate area. */
.tm :deep([data-detail] .tm-pin[data-precision='near'] .tm-glyph) { outline: 1px dashed #fff; }
.tm :deep(.tm-pin--clinic .tm-label) { color: #d4ffbc; }
.tm :deep(.tm-building.is-on:not(.tm-rating) .tm-glyph) { transform: translateY(-32px); }
.tm :deep(.tm-building.is-on:not(.tm-rating)::before) {
  content: ''; position: absolute; bottom: 50%; width: 2px; height: 20px;
  background: #fff; box-shadow: 0 0 2px #000;
}
.tm :deep(.tm-building.is-on:not(.tm-rating)::after) {
  content: ''; position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%);
  width: 10px; height: 10px; border: 2px solid #fff; border-radius: 50%; box-shadow: 0 0 0 1px #091610;
}
.tm :deep(.tm-building.is-on[data-precision='near']::after) { width: 28px; height: 28px; border-style: dashed; }
/* Number and shape carry the rating even without colour. */
.tm .tm-hud, .tm .tm-only { font-family: var(--fg-body); }
.tm :deep(.tm-pin .tm-label) { font: 650 12px/1.35 var(--fg-body); letter-spacing: 0; text-transform: none; }
.tm :deep(.tm-canvas:has(.tm-b5-close-up) [data-pin="chang-san-air-base"] .tm-label) { visibility: hidden; pointer-events: none; }
.tm :deep(.tm-marker:not(:hover, :focus-visible) .tm-label.is-crowded) { visibility: hidden; pointer-events: none; }
.tm :deep(.tm-pin.tm-rating .tm-glyph) {
  width: 26px; height: 26px; border: 2px solid #101514; border-radius: 6px;
  transform: none; background: var(--tm-t); color: #101514; font: 800 15px/1 system-ui, sans-serif;
  box-shadow: 0 0 0 1px #fff9, 0 2px 5px #000c;
}
.tm :deep(.tm-pin.tm-rating.is-part .tm-glyph) { width: 22px; height: 22px; border-radius: 50%; font-size: 13px; }
.tm :deep(.tm-pin.tm-rating.is-on .tm-glyph) { outline: 3px solid white; outline-offset: 1px; }
.tm :deep(.tm-pin.tm-rating .tm-label) { display: block; color: #fff; background: #0b100feb; border: 0; }
.tm-rating-key {
  position: absolute; z-index: 780; bottom: max(0.75rem, env(safe-area-inset-bottom)); left: 0.75rem;
  width: min(24rem, calc(100% - 1.5rem)); padding: 0.65rem 0.8rem; background: #0b100ff2;
  color: #f7f5ea; border: 1px solid #ffffff38; border-radius: 10px; pointer-events: none;
  font: 13px/1.4 system-ui, sans-serif;
}
.tm-rating-key.folded { width: auto; padding-block: 0; }
.tm-rating-key button {
  pointer-events: auto; display: block; width: 100%; min-height: 44px; text-align: left;
  color: inherit; background: transparent; border: 0; padding: 0 1.4rem 0 0; position: relative; font: inherit;
}
.tm-rating-key button b { position: absolute; top: 50%; right: 0; transform: translateY(-50%); font-size: 18px; }
.tm-rating-key ol { display: flex; justify-content: space-between; gap: 0.125rem; margin: 0.45rem 0; padding: 0; list-style: none; }
.tm-rating-key li { display: grid; justify-items: center; gap: 2px; font-size: 12px; }
.tm-rating-key li b { display: grid; place-items: center; width: 1.35rem; height: 1.35rem; border-radius: 4px; background: var(--tm-t); color: #101514; }
.tm-rating-key .muted { opacity: 0.45; text-decoration: line-through; }
.tm-rating-key > span { color: #c8d1cb; font-size: 12px; }
.tm-rating-key:has(~ .tm-only) { bottom: 4.75rem; }
@media (max-height: 32rem) {
  .tm-rating-key { width: auto; max-width: calc(100% - 5rem); padding: 0.35rem 0.65rem; font-size: 12px; }
  .tm-rating-key ol { gap: 0.5rem; margin: 0.2rem 0 0; }
  .tm-rating-key li { display: flex; gap: 3px; }
  .tm-rating-key > span { display: none; }
}
@media (max-width: 420px) {
  .tm .tm-hud-btn, .tm .tm-view button { letter-spacing: 0; font-size: 0.75rem; text-transform: none; }
  .tm-rating-key { padding: 0.5rem 0.625rem; }
}
/* Leave the bottom coordinate row clear without changing Leaflet bounds. */
.tm-frame:has(.dmz-grid-edges) :is(.tm-rating-key, .tm-only) { bottom: calc(23px + env(safe-area-inset-bottom)); }
.tm-frame:has(.dmz-grid-edges) .tm-rating-key:has(~ .tm-only) { bottom: calc(23px + 4rem + env(safe-area-inset-bottom)); }
.tm--sheet .tm-frame:has(.dmz-grid-edges) .tm-hud { top: calc(23px + env(safe-area-inset-top)); }
.tm--sheet .tm-frame:has(.dmz-grid-edges) .tm-only { top: calc(23px + 3.75rem + env(safe-area-inset-top)); bottom: auto; }
.tm--sheet .tm-frame:has(.dmz-grid-edges) .tm-controls { bottom: calc(var(--tm-sheet-h, 0px) + 23px); }
/* Touch: every control is at least 44px tall. */
@media (pointer: coarse) {
  .tm-text, .tm-seg button, .tm-group-btn, .tm-check { min-height: 2.75rem; }
  .tm-only button { width: 2.75rem; height: 2.75rem; }
}
@media (prefers-reduced-motion: reduce) { .tm :deep(*) { transition: none !important; animation: none !important; } }
</style>
