// Resolve collisions in CSS pixels only. The Leaflet coordinates, saved links
// and grid squares always refer to the original spot. A leader connects every
// displaced symbol to it. Rank is stable across pans at the same zoom.
const offsets = [[0, 0]]
for (let r = 6; r <= 60; r += 6) {
  for (let a = 0; a < 16; a++) {
    const theta = Math.PI * a / 8
    offsets.push([Math.round(r * Math.sin(theta)), Math.round(-r * Math.cos(theta))])
  }
}

/**
 * @param {{x:number,y:number,width:number,height:number,priority:number,fixed?:boolean}[]} items
 * @param {{left:number,top:number,right:number,bottom:number}[]} obstacles
 * @param {{left:number,top:number,right:number,bottom:number}} bounds
 */
export function spreadMarkers(items, obstacles, bounds) {
  const used = [...obstacles]
  const sorted = items.map((item, index) => ({ ...item, index }))
    .sort((a,b) => Number(!!b.fixed) - Number(!!a.fixed) || a.priority - b.priority)
  const result = items.map(() => ({ dx: 0, dy: 0 }))
  for (const { index, x, y, width, height, fixed } of sorted) {
    if (x < bounds.left || x > bounds.right || y < bounds.top || y > bounds.bottom) continue
    const w = width / 2, h = height / 2
    for (const [dx, dy] of offsets) {
      const left = x + dx - w, right = left + width, top = y + dy - h, bottom = top + height
      if (!fixed) {
        if (left < bounds.left || right > bounds.right || top < bounds.top || bottom > bounds.bottom) continue
        if (used.some(box => left < box.right && right > box.left && top < box.bottom && bottom > box.top)) continue
      }
      used.push({ left, top, right, bottom })
      result[index] = { dx, dy }
      break
    }
  }
  return result
}

// Groups from distinct districts can still touch on a small screen. Merge
// their symbols only while their hit targets overlap. Keep the largest group's
// true anchor, never an averaged coordinate or an unbounded chain of neighbors.
export function nearestGroup(groups, at, scale, gap) {
  let nearest
  let best = Infinity
  for (const other of groups) {
    if (other.top === 'selected') continue
    const dx = Math.abs(other.anchor[0] - at[0]) * scale
    const dy = Math.abs(other.anchor[1] - at[1]) * scale
    if (dx >= gap.x || dy >= gap.y) continue
    const distance = Math.hypot(dx, dy)
    if (distance < best) { best = distance; nearest = other }
  }
  return nearest
}

export function compactGroups(groups, scale, gap) {
  const result = []
  for (const group of [...groups].sort((a,b) => b.members.length - a.members.length)) {
    if (group.top === 'selected') { result.push(group); continue }
    const nearest = nearestGroup(result, group.anchor, scale, gap)
    if (nearest) {
      nearest.members.push(...group.members)
      nearest.shared = true
    } else result.push({ ...group, members: [...group.members] })
  }
  return result
}
