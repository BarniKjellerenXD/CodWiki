// Run after collect-dmz-reference.mjs --details. The review output stays in
// .cache so a change upstream cannot edit any published game data by itself.
import { readFile, writeFile } from 'node:fs/promises'
import { codmunityItems, codmunityTrees } from '../shared/dmz-reference.mjs'
import { intelEntry } from '../shared/dmz-stations.mjs'
import { byUid } from '../shared/dmz-field.mjs'
import { materialsOf, recipeCostSource } from '../shared/dmz-links.mjs'
import { dmzLevels } from '../shared/dmz-levels.mjs'

const root = new URL('../.cache/dmz/', import.meta.url)
const read = async name => JSON.parse(await readFile(new URL(name + '.json', root), 'utf8'))
const { items, progression, traits, crafting } = await read('reference')
const details = await read('item-details')
const pages = new Map(Object.entries(codmunityItems).filter(([, it]) => it.page).map(([id, it]) => [it.page, id]))
const levels = {}
const conflicts = []
const known = new Set(dmzLevels.map(row => row.level))
for (const { slug, unlock } of details) {
  const id = pages.get(slug)
  if (!id) throw Error('Review and map the new item slug ' + slug)
  if (!unlock) continue
  levels[id] = unlock.split(/;\s*/).map(text => {
    const match = text.match(/^DMZ level (\d+)(?: \((recipe|reward|x\d+)\))?$/i)
    if (!match) throw Error('Unrecognized item level for ' + slug + ': ' + text)
    const level = Number(match[1])
    if (!known.has(level) || (!match[2] && level !== 2)) throw Error('Review ' + slug + ': ' + text)
    const kind = id === 'large-backpack' ? 'disputed' : (match[2] || 'recipe') === 'recipe' ? 'recipe' : 'reward'
    const qty = match[2]?.startsWith('x') ? Number(match[2].slice(1)) : 1
    const track = progression.filter(p => p.path === '/dmz/items/' + slug)
    if (track.length && !track.some(p => p.level === level)) conflicts.push([slug, level, track.map(p => p.level)])
    return { level, kind, qty }
  })
}
if (details.length !== pages.size) throw Error('Not all linked pages were collected. Check the item index.')
const confirmed = traits.filter(t => t.status !== 'leaked')
console.log('Index / mapped', items.length, Object.keys(codmunityItems).length)
console.log('Non-leak traits to review', confirmed.filter(t => codmunityTrees[t.slug] !== t.tree).map(t => t.slug))
console.log('Trait IDs no longer listed', Object.keys(codmunityTrees).filter(id => !confirmed.some(t => t.slug === id)))
console.log('Linked item pages / with level', details.length, Object.keys(levels).length)
console.log('Detail vs progression levels', conflicts)
for (const { slug, recipe } of crafting) {
  const uid = 'item-' + pages.get(slug)
  const entry = intelEntry(byUid(uid)?.data.recipe)
  if (!entry) throw Error('Review new recipe ' + slug)
  const guide = materialsOf(entry).map(part => [part.row.id, part.amount]).sort()
  const reference = recipe.map(part => [part.slug, part.qty]).sort()
  if (JSON.stringify(guide) !== JSON.stringify(reference)) {
    console.log('Check recipe:', slug, recipeCostSource(entry) || 'NEW DIFFERENCE')
  } else if (recipeCostSource(entry)) console.log('Check if the data now agrees:', slug)
}
// Level 33 was listed under "Electronics" on the progression track. CodWiki
// follows the in-game card for Electronic Sensors. See shared/dmz-levels.mjs.
levels['electronic-sensors'] = [{ level: 33, kind: 'reward', qty: 2 }]
const lines = Object.entries(levels).sort(([a], [b]) => a.localeCompare(b, 'en'))
  .map(([id, unlocks]) => "  '" + id + "': " + JSON.stringify(unlocks) + ',')
await writeFile(new URL('item-levels.mjs', root), [
  '// Reviewed item rewards and printer unlocks. See scripts/review-dmz-reference.mjs and docs/dmz-field-guide.md.',
  'export const itemLevels = {', ...lines, '}', '',
].join('\n'))
