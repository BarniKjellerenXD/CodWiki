// CSS pixels relative to the Leaflet container. Never label a cell by its
// offscreen centre or extend the surveyed grid into empty pan space.
export const edgeSize = 18
const gap = 2
const half = edgeSize / 2
function overlaps(a, b) {
  // At minimum zoom the X01 pitch is just over 18px. Adjacent labels
  // can share an edge there. Always leave space around controls.
  const margin = a.edge === b.edge ? 0 : gap
  return a.left < b.right + margin && a.right > b.left - margin
    && a.top < b.bottom + margin && a.bottom > b.top - margin
}

export function gridEdgeLabels(grid, view, crop, obstacles = [], { topFirst = false, singleRow = false } = {}) {
  function cells(horizontal, names, start, end) {
    const low = horizontal ? 'left' : 'top', high = horizontal ? 'right' : 'bottom'
    const step = (end - start) / names.length
    const visible = []
    for (let i = 0; i < names.length; i++) {
      const a = Math.max(start + i * step, view[low], crop[low])
      const b = Math.min(start + (i + 1) * step, view[high], crop[high])
      if (b - a >= 10) visible.push({ horizontal, text: names[i], a, b })
    }
    return visible
  }
  const columns = cells(true, [...grid.columns], grid.left, grid.right)
  const rows = cells(false, Array.from({ length: grid.rows }, (_, i) => String(i + 1)), grid.top, grid.bottom)
  if (!columns.length || !rows.length) return []

  const labels = [], occupied = [...obstacles]
  function place(cell, edge, distance = 0) {
    const { horizontal, text, a, b } = cell
    const inward = edge === 'top' || edge === 'left' ? 1 : -1
    const along = Math.round(view[edge] + inward * (half + gap + distance))
    const centre = Math.round((a + b) / 2)
    const near = occupied.filter(r => horizontal
      ? r.top < along + half + gap && r.bottom > along - half - gap
      : r.left < along + half + gap && r.right > along - half - gap)
    // Slide along the same cell before moving away from the edge. Keep
    // the glyph inside it even on narrow screens and cropped outer rows.
    const room = Math.min(48, (b - a) / 2 - 4)
    for (let delta = 0; delta <= room; delta += 2) {
      for (const pos of delta ? [centre - delta, centre + delta] : [centre]) {
        const x = horizontal ? pos : along, y = horizontal ? along : pos
        const rect = { edge, left: x - half, top: y - half, right: x + half, bottom: y + half }
        if (rect.left < view.left || rect.right > view.right || rect.top < view.top || rect.bottom > view.bottom
          || near.some(other => overlaps(rect, other))) continue
        labels.push({ text, edge, x, y })
        occupied.push(rect)
        return true
      }
    }
    return false
  }

  // Fill two continuous edges first. Mirror them only when there is room
  // for a useful run, so a lone duplicate never sits between toolbar buttons.
  // On X01 the first row is cropped to half a cell. Reserve that corner
  // first, since the B label has more space to shift within its column.
  const vertical = [rows, 'left', 'right']
  const axes = topFirst ? [vertical, [columns, 'top', 'bottom']] : [[columns, 'bottom', 'top'], vertical]
  const mirrored = new Set()
  for (const [items, primary, other] of axes) {
    for (const cell of items) {
      if (place(cell, primary)) continue
      for (let d = 0; d <= 64; d += 4) {
        if (place(cell, other, d)) { mirrored.add(cell); break }
        if (d && place(cell, primary, d)) break
      }
    }
  }
  for (const [items, , other] of axes) {
    if (singleRow && items === columns) continue
    const count = labels.length, occupiedCount = occupied.length
    for (const cell of items) if (!mirrored.has(cell)) place(cell, other)
    const onEdge = labels.filter(label => label.edge === other).length
    if (onEdge < items.length / 2) {
      labels.length = count
      occupied.length = occupiedCount
    }
  }
  return labels
}
