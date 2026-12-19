import { locationType } from './mapFilters.mjs'

// Coordinates, deep links and area radii always refer to the artwork. Solve
// collisions once per zoom in CSS pixels, independent of the current pan.
const offsets = [[0, 0]]
for (const distance of [6, 12, 18, 24, 30, 36, 42, 48]) {
  for (let i = 0; i < 12; i++) {
    const angle = Math.PI * i / 6
    offsets.push([Math.round(distance * Math.cos(angle)), Math.round(distance * Math.sin(angle))])
  }
}

const important = new Set(['perk-machine', 'power-switch', 'pack-a-punch', 'wunderfizz', 'generator'])
export function samePoint(items) {
  return items.every(item => Math.abs(item.x - items[0].x) < .00001 && Math.abs(item.y - items[0].y) < .00001)
}

export function groupPins(locations, layer, zoom, selected, focus, touch = false) {
  const priority = location => location.id === focus ? 0 : selected.has(location.id) ? 1
    : important.has(locationType(location)) ? 2 : location.overview ? 3 : 4
  const scale = 2 ** zoom
  const gap = touch ? 42 : 37
  const groups = []
  const points = new Map()
  // Resolve identical locations first. A selected quest stop owns the badge
  // even if the overlapping machine occurred first in the source file.
  for (const location of [...locations].sort((a, b) => priority(a) - priority(b))) {
    const key = location.x.toFixed(5) + ':' + location.y.toFixed(5)
    if (!points.has(key)) points.set(key, [])
    points.get(key).push(location)
  }
  for (const members of points.values()) {
    const first = members[0]
    const rank = priority(first)
    const x = first.x * layer.width * scale
    const y = first.y * layer.height * scale
    // Keep highlighted stops legible. For dense sets, use one chooser for
    // neighbors instead of drawing a thicket of long leader lines.
    const limit = rank < 2 ? 48 : points.size <= 18 ? 24 : points.size <= 36 ? 12 : 0
    const neighbors = groups.filter(group => Math.abs(group.x - x) < gap + limit && Math.abs(group.y - y) < gap + limit)
    const position = offsets.find(([dx, dy]) => Math.hypot(dx, dy) <= limit + .5 &&
      neighbors.every(other => Math.abs(other.x - x - dx) >= gap || Math.abs(other.y - y - dy) >= gap))
    if (position) {
      const [dx, dy] = position
      groups.push({ members, x: x + dx, y: y + dy, dx, dy })
    } else {
      // Merge into a nearby fixed anchor, never a moving average. This keeps
      // long strings of adjacent rooms from collapsing into a single pin.
      const distance = group => Math.hypot(group.x - x, group.y - y)
      const nearest = neighbors.reduce((a, b) => distance(a) <= distance(b) ? a : b)
      nearest.members.push(...members)
    }
  }
  return groups
}

export function labelPosition(point, size, boxes, bounds) {
  const { x, y } = point
  const { width, height } = size
  const gap = 22
  for (const [left, top] of [
    [x - width / 2, y + gap], [x - width / 2, y - gap - height],
    [x + gap, y - height / 2], [x - gap - width, y - height / 2],
  ]) {
    const right = left + width, bottom = top + height
    if (left < bounds.left + 3 || right > bounds.right - 3 || top < bounds.top + 3 || bottom > bounds.bottom - 3) continue
    if (boxes.some(box => left < box.right + 2 && right + 2 > box.left && top < box.bottom + 2 && bottom + 2 > box.top)) continue
    return { left, top, right, bottom }
  }
}
