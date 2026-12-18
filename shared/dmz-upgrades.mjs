import { upgradeCosts } from './dmz-upgrade-costs.mjs'

const caps = ['250K', '500K', '1M', '2M', '5M', '10M', '25M', '50M', '100M', '250M', '500M', '1B', '2B']
/** @type {Array<[string, string, string]>} */
const lines = [
  ['stash', 'Item stash', '18 more item slots'],
  ['weapon', 'Weapon stash', '6 more weapon slots'],
  ['bank', 'Bank', 'Raise the cash limit'],
  ['uncommon', 'Uncommon printing', 'Print Uncommon ingredients'],
  ['epic', 'Epic printing', 'Print Epic ingredients'],
  ['gunsmith', 'Gunsmith', '5% more off purchases'],
  ['vendor', 'Vendor stock', 'Expand the shop selection'],
  ['mia', 'MIA recovery', '5% rescue discount'],
  ['dogtag', 'Dog Tag Case', '20 more tag slots'],
]
/** @type {Record<string, {tier: string, cost: number|null, needs: Record<string, number>}>} */
const costs = upgradeCosts
export const upgradeLines = lines.map(([id, name, effect]) => ({
  id, name, effect,
  requires: { gunsmith: 'Gunsmith · level 10', vendor: 'Vendor · level 5 and Bank II', dogtag: 'Dog Tag Case · level 20' }[id],
  tiers: Object.entries(costs).filter(([key]) => key.startsWith(id + '-')).map(([key, tier], index) => ({
    ...tier, id: key, line: id, level: index + 1, name: (name + ' ' + tier.tier).trim(),
    effect: id === 'bank' ? '$' + caps[index] + ' limit' : effect,
  })),
}))
export const upgradeTiers = upgradeLines.flatMap(line => line.tiers)
export const upgradesFor = id => upgradeTiers.filter(tier => tier.needs[id])

export function normalizeLevels(levels) {
  return Object.fromEntries(upgradeLines.map(({ id, tiers }) => [id,
    Number.isInteger(levels?.[id]) ? Math.min(tiers.length, Math.max(0, levels[id])) : 0,
  ]))
}

export function upgradeRequirements(levels, nextOnly = false) {
  const normalized = normalizeLevels(levels)
  const missing = upgradeTiers.filter(tier => nextOnly ? tier.level === normalized[tier.line] + 1 : tier.level > normalized[tier.line])
  /** @type {Record<string, number>} */
  const needs = {}
  let knownCost = 0
  let unknownCosts = 0
  for (const { cost, needs: materials } of missing) {
    if (cost === null) unknownCosts++
    else knownCost += cost
    for (const [id, qty] of Object.entries(materials)) needs[id] = (needs[id] || 0) + qty
  }
  return { needs, knownCost, unknownCosts, missing }
}
