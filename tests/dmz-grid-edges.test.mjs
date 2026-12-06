import test from 'node:test'
import assert from 'node:assert/strict'
import { gridEdgeLabels, edgeSize } from '../shared/dmz-grid-edges.mjs'
import { hajinMap, squareOf, toArt } from '../shared/dmz-map.mjs'
import { x01Grid, x01Square } from '../shared/dmz-x01.mjs'

const rect = (left, top, right, bottom) => ({ left, top, right, bottom })
const axis = (labels, edges) => [...new Set(labels.filter(l => edges.includes(l.edge)).map(l => l.text))].join('')
const cols = labels => axis(labels, ['top', 'bottom'])
const rows = labels => axis(labels, ['left', 'right'])
const { left, top, cell, columns, rows: count } = hajinMap.grid
const hajin = {
  ...rect(...toArt([left, top]), ...toArt([left + columns.length * cell, top + count * cell])),
  columns, rows: count,
}
const x01 = {
  ...x01Grid, right: x01Grid.left + x01Grid.cell * x01Grid.columns.length,
  bottom: x01Grid.top + x01Grid.cell * x01Grid.rows,
}

test('Hajin axes use the fitted Tac Map grid and keep the exceptional B0 reference local', () => {
  const fit = gridEdgeLabels(hajin, rect(0, 0, 1166, 1080), hajin)
  assert.equal(cols(fit), 'ABCDEFGHIJ')
  assert.equal(rows(fit), '123456789')
  assert.equal(squareOf([left + cell * 1.5, top - cell / 2]), 'B0')
  for (const l of fit) {
    const { x, y, scale } = hajinMap.toArt
    if ('ABCDEFGHIJ'.includes(l.text)) assert.equal(squareOf([(l.x - x) / scale, top + cell / 2]), l.text + '1')
    else assert.equal(squareOf([left + cell / 2, (l.y - y) / scale]), 'A' + l.text)
  }
})

test('panning inside one magnified cell keeps both coordinates visible and never extrapolates off the grid', () => {
  const grid = { ...rect(-800, -700, 1200, 1300), columns: 'AB', rows: 2 }
  const visible = gridEdgeLabels(grid, rect(15, 20, 165, 220), grid)
  assert.deepEqual(visible.map(({ text, x, y }) => [text, x, y]), [
    ['A', 90, 209], ['1', 26, 120], ['A', 90, 31], ['1', 154, 120],
  ])
  const moved = gridEdgeLabels(grid, rect(240, 320, 390, 520), grid)
  assert.equal(cols(moved), 'B')
  assert.equal(rows(moved), '2')
  assert.deepEqual(gridEdgeLabels(grid, rect(1210, 0, 1350, 300), grid), [])
})

test('controls on both sides leave a readable fallback within the visible cell', () => {
  const grid = { ...rect(0, 0, 320, 420), columns: 'ABCD', rows: 4 }
  const blocks = [rect(0, 0, 200, 57), rect(0, 350, 200, 420), rect(255, 0, 320, 205)]
  const labels = gridEdgeLabels(grid, grid, grid, blocks)
  assert.deepEqual([...cols(labels)].sort().join(''), 'ABCD')
  assert.deepEqual([...rows(labels)].sort().join(''), '1234')
  const d = edgeSize / 2
  for (const { x, y } of labels) {
    assert.ok(blocks.every(b => x + d <= b.left || x - d >= b.right || y + d <= b.top || y - d >= b.bottom))
    blocks.push(rect(x - d, y - d, x + d, y + d))
  }
})

test('both X01 plans and the registered vault crop agree with the cursor, including cropped outer rows', () => {
  for (const [crop, letters, numbers] of [[rect(0, 0, 1200, 1100), 'BCDEFGHI', '12345678'], [rect(175, 98, 405, 328), 'CD', '23']]) {
    const labels = gridEdgeLabels(x01, rect(-100, -100, 1300, 1200), crop)
    assert.equal(cols(labels), letters)
    assert.equal(rows(labels), numbers)
    for (const l of labels) {
      if (letters.includes(l.text)) assert.equal(x01Square([l.x, 100]), l.text + '2')
      else assert.equal(x01Square([200, l.y]), 'C' + l.text)
    }
  }
  assert.equal(x01Square([2.7, 85]), 'B2')
  assert.equal(x01Square([149.4, 231.7]), 'C3')
})

test('a narrow Hajin result sheet keeps a single top row clear of the toolbar and selected site', () => {
  const grid = { ...rect(24, 198, 305, 451), columns: 'ABCDEFGHIJ', rows: 9 }
  const labels = gridEdgeLabels(grid, rect(0, 0, 320, 348), grid,
    [rect(10, 23, 295, 71), rect(122, 278, 310, 324), rect(53, 320, 77, 347)],
    { topFirst: true, singleRow: true })
  assert.equal(axis(labels, ['top']), 'ABCDEFGHIJ')
  assert.equal(axis(labels, ['bottom']), '')
  assert.equal(rows(labels), '12345')
})

test('short X01 overview preserves the cropped first row and every column beside the zoom and fit controls', () => {
  const grid = { ...rect(5, -13, 281, 263), columns: 'BCDEFGHI', rows: 8 }
  const view = rect(0, 0, 288, 260)
  const labels = gridEdgeLabels(grid, view, view, [rect(10, 24, 52, 104), rect(180, 24, 265, 68)], { topFirst: true })
  assert.equal([...cols(labels)].sort().join(''), 'BCDEFGHI')
  assert.equal([...rows(labels)].sort().join(''), '12345678')
  for (const l of labels) {
    if ('BCDEFGHI'.includes(l.text)) assert.equal('BCDEFGHI'[Math.floor((l.x - 5) / 34.5)], l.text)
    else assert.equal(Math.floor((l.y + 13) / 34.5) + 1, Number(l.text))
  }
})
