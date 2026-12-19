import { symbolFor, symbolSvg } from './zombieSymbols.mjs'
import { labelPosition } from './zombieLayout.mjs'

export function decorateFieldPin(element, location, items, dx, dy, selected, showLabels) {
  element.classList.add('z-pin')
  element.dataset.symbol = symbolFor(location)
  // All pictograms are static local paths. Labels are always text nodes.
  element.innerHTML = symbolSvg(element.dataset.symbol)
  if (dx || dy) {
    const leader = document.createElement('i')
    leader.className = 'z-leader'
    leader.style.width = Math.hypot(dx, dy) + 'px'
    leader.style.transform = 'rotate(' + Math.atan2(-dy, -dx) + 'rad)'
    element.prepend(leader)
  }
  if (items.length > 1) {
    const count = document.createElement('small')
    count.className = 'atlas-marker-stack'
    count.dataset.count = String(items.length)
    element.append(count)
  }
  if (showLabels && (items.length <= 3 || selected)) {
    const label = document.createElement('span')
    label.className = 'z-label'
    const area = items.find(item => item.typeId === 'named-area')
    const name = !selected && area ? area.label : location.label
    label.textContent = name.replace(/ · (Normal|Destroyed)$/, '')
    element.append(label)
  }
}

// Measure once after Leaflet has positioned the pins. Only labels can be
// omitted. All locations remain reachable on the map and in the side list.
export function placeFieldLabels(canvas) {
  if (!canvas) return
  const bounds = canvas.getBoundingClientRect()
  if (!bounds.width || !bounds.height) return
  const points = [...canvas.querySelectorAll('.z-pin')].map(element => {
    const rect = element.getBoundingClientRect()
    const label = element.querySelector('.z-label')
    return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2, label, size: label?.getBoundingClientRect() }
  })
  const boxes = points.map(({ x, y }) => ({ left: x - 17, right: x + 17, top: y - 17, bottom: y + 17 }))
  for (const control of canvas.parentElement.querySelectorAll('.z-map-tools button, .z-pin-note')) {
    boxes.push(control.getBoundingClientRect())
  }
  for (const point of points) {
    const { x, y, size, label } = point
    if (!label) continue
    const inside = x >= bounds.left && x <= bounds.right && y >= bounds.top && y <= bounds.bottom
    const box = inside && labelPosition(point, size, boxes, bounds)
    label.style.visibility = box ? 'visible' : 'hidden'
    if (!box) continue
    boxes.push(box)
    label.style.left = 'calc(50% + ' + Math.round(box.left - x) + 'px)'
    label.style.top = 'calc(50% + ' + Math.round(box.top - y) + 'px)'
  }
}
