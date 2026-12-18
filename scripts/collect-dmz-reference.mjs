// Run manually for editorial review. Never execute a downloaded script or
// import community claims into the guide as publisher-confirmed information.
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { parseExpressionAt } from 'acorn'
import { setTimeout as pause } from 'node:timers/promises'

const root = new URL('../.cache/dmz/', import.meta.url)
await mkdir(root, { recursive: true })
const records = {}
const offline = process.argv.includes('--offline')
async function download(page, path) {
  const response = await fetch('https://codmunity.gg/dmz/' + page, {
    headers: { 'User-Agent': 'CodWiki-ReferenceReview/1.0' }, signal: AbortSignal.timeout(30000),
  })
  if (!response.ok) throw Error(page + ' ' + response.status)
  await writeFile(path, await response.text())
  await pause(1800)
}
function literal(node) {
  switch (node.type) {
    case 'SequenceExpression': return literal(node.expressions[0])
    case 'Literal': return node.value
    case 'ArrayExpression': return node.elements.map(literal)
    case 'ObjectExpression': return Object.fromEntries(node.properties.map(p => [p.key.name, literal(p.value)]))
    case 'UnaryExpression': if (node.operator === '!') return !literal(node.argument); break
    case 'AssignmentExpression': return literal(node.right)
  }
  throw Error('Unexpected expression in reference table: ' + node.type)
}
for (const [page, marker] of Object.entries({
  items: 'groups', 'loot-tracker': 'items', traits: 'trees', progression: 'levels',
  crafting: 'recipes', bosses: 'groups', missions: 'acts',
})) {
  const path = new URL(page + '.html', root)
  if (!offline && !process.argv.includes('--resume')) await download(page, path)
  const html = await readFile(path, 'utf8')
  const prefix = new RegExp(',' + marker + ':\\$R\\[\\d+\\]=\\[\\$R\\[\\d+\\]=\\{')
  const start = html.search(prefix)
  if (start === -1) throw Error('Cannot locate table: ' + page)
  const data = literal(parseExpressionAt(html, start + marker.length + 2, { ecmaVersion: 'latest' }))
  records[page] = ({
    items: () => data.flatMap(group => group.items),
    traits: () => data.flatMap(group => group.traits),
    bosses: () => data.flatMap(group => group.bosses),
    missions: () => data.flatMap(group => group.missions.map(({ slug, title, kind, location }) => ({ slug, title, kind, location }))),
    progression: () => data.flatMap(level => level.rows),
  }[page] || (() => data))()
  console.log(page, records[page].length)
}
await writeFile(new URL('reference.json', root), JSON.stringify(records, null, 2))

if (process.argv.includes('--details')) {
  const dir = new URL('codmunity/', root)
  await mkdir(dir, { recursive: true })
  const details = []
  for (const { slug } of records.items.filter(it => it.page)) {
    if (!/^[a-z0-9-]+$/.test(slug)) throw Error('Invalid item slug')
    const file = new URL(slug + '.html', dir)
    if (!offline && !(process.argv.includes('--resume') && await readFile(file).then(() => true, () => false))) {
      await download('items/' + slug, file)
    }
    const html = await readFile(file, 'utf8')
    const prefix = 'view:"item",item:'
    const start = html.lastIndexOf(prefix)
    if (start < 0) throw Error('Missing detail fields for ' + slug)
    // Only parse the object on the right of the assignment, not the surrounding state.
    const assignment = html.slice(start + prefix.length).match(/^\$R\[\d+\]=/)
    if (!assignment) throw Error('Unexpected item payload for ' + slug)
    const data = literal(parseExpressionAt(html, start + prefix.length + assignment[0].length, { ecmaVersion: 'latest' }))
    if (data.slug !== slug) throw Error('Unexpected result for ' + slug)
    const { name, unlock, where, opens, droppedBy, aliases, recipe, cost, location } = data
    details.push({ slug, name, unlock, where, opens, droppedBy, aliases, recipe, cost, location })
    if (details.length % 10 === 0) console.log('Item pages reviewed', details.length)
  }
  await writeFile(new URL('item-details.json', root), JSON.stringify(details, null, 2))
  console.log('Item details', details.length)
}
