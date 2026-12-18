// X01 Resupply, 15 December 2026 – 5 January 2027. Snapshot on 18 Dec.
// https://codcentral.net/blog/mw4-dmz-events/ · the backpack reward changed
// after launch. Keep this event separate from permanent Printer recipes.
export const resupplyPath = '/dmz/items?view=resupply'
/** @type {Array<[string, Record<string, number>]>} */
const exchanges = [
  ['item-gilded-guardian-of-allegiance', { 'high-tenacity-fibers': 6, 'reactive-metals': 8, 'medal-of-unquestioning-service': 10 }],
  ['item-survivor-box', { 'binding-catalyst': 6, biomaterials: 8, 'animal-trial-records-r-4': 10 }],
  ['key-x01-deep-vault-406', { cpu: 6, 'nano-structured-alloy': 6, 'r-4-bio-compound': 10 }],
  ['item-large-secure-backpack', { 'nylon-cloth': 6, 'rigid-synthetics': 8, 'gilded-maritime-relic': 5 }],
  ['item-door-breacher-charge', { 'stock-rod': 6, detonators: 8, 'ceramic-pup-of-loyalty': 5 }],
  ['item-3-5-plate-armor-vest', { 'structural-alloy': 6, 'reactive-metals': 10, 'weapons-grade-isotope': 2 }],
]
export const trades = exchanges.map(([uid, needs]) => ({
  uid, needs, output: 2, path: resupplyPath + '#trade-' + uid,
}))
export const tradedRewards = value => Array.isArray(value) ? trades.map(t => t.uid).filter(uid => value.includes(uid)) : []
export function remainingTrades(done) {
  /** @type {Record<string, number>} */
  const needs = {}
  for (const trade of trades) if (!done.includes(trade.uid)) {
    for (const [id, amount] of Object.entries(trade.needs)) needs[id] = (needs[id] || 0) + amount
  }
  return needs
}
export const tradesFor = uid => trades.filter(t => uid === t.uid || (uid.startsWith('item-') && t.needs[uid.slice(5)]))
