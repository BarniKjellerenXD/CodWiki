import { spreadMarkers } from '#shared/dmz-marker-layout.mjs'

type Positioned = { at: number[] }

export function nearestFirst(anchor: number[]) {
  const distance = ({ at }: Positioned) => Math.hypot(at[0]! - anchor[0]!, at[1]! - anchor[1]!)
  return (a: Positioned, b: Positioned) => distance(a) - distance(b)
}

// Read anchor locations in one pass. Only the contents move, keeping the
// marker element, native keyboard focus and the click target in Leaflet.
export function positionSymbols(canvas: HTMLElement, bounds: DOMRect, controls: DOMRect[]) {
  // The shadow pane pans with the markers, below every individual icon.
  // A line from a high-priority marker must never cross a neighbor's glyph.
  const pane = canvas.querySelector<HTMLElement>('.leaflet-shadow-pane')
  if (!pane) return
  const origin = pane.getBoundingClientRect()
  const leaders = [...pane.querySelectorAll<HTMLElement>('.tm-leader')]
  const items = [...canvas.querySelectorAll<HTMLElement>('.tm-marker:not(.tm-marker--fan)')].flatMap(marker => {
    const face = marker.querySelector<HTMLElement>(':scope > :is(.tm-pin,.tm-chip-m,.tm-tag)')
    if (!face || getComputedStyle(marker).visibility === 'hidden') return []
    const title = face.classList
    const active = title.contains('is-on') || title.contains('is-open')
    const anchor = marker.getBoundingClientRect()
    const chip = title.contains('tm-chip-m')
    const size = face.querySelector<HTMLElement>('.tm-glyph,.tm-chip-in,.tm-tag-box')!
    const pad = chip && !active ? 10 : 4
    const building = title.contains('tm-building') && !title.contains('tm-rating')
    // Reserve a counted group's larger footprint first. Small service
    // symbols can fit into gaps that are too narrow for a pair of icons.
    const priority = title.contains('is-dim') ? 6 : title.contains('tm-rating') ? 1 : chip ? 2
      : title.contains('tm-tag') || building ? 3 : title.contains('tm-pin--poi') ? 4 : 5
    return [{
      face, x: anchor.left + anchor.width / 2,
      y: anchor.top + anchor.height / 2 - (active && building ? 32 : 0),
      fixed: active, priority, width: size.offsetWidth + pad, height: size.offsetHeight + pad,
    }]
  })
  const spots = spreadMarkers(items, controls, bounds)
  items.forEach(({ face, x, y }, index) => {
    const { dx, dy } = spots[index]!
    face.style.translate = dx || dy ? dx + 'px ' + dy + 'px' : ''
    if (!dx && !dy) return
    let leader = leaders.pop()
    if (!leader) {
      leader = document.createElement('i')
      leader.className = 'tm-leader'
      leader.setAttribute('aria-hidden', 'true')
      pane.append(leader)
    }
    leader.style.left = (x - origin.left) + 'px'
    leader.style.top = (y - origin.top - 1) + 'px'
    leader.style.width = Math.hypot(dx, dy) + 'px'
    leader.style.transform = 'rotate(' + Math.atan2(dy, dx) + 'rad)'
  })
  leaders.forEach(leader => leader.remove())
}
