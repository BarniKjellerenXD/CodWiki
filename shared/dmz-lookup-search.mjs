export function normalizeLookup(text) {
  return text.toLowerCase().normalize('NFKD').replace(/\p{M}+/gu, '')
    .replace(/['’]/g, '').replace(/[^a-z0-9]+/g, ' ').trim()
}

export function locationSearch(query, names) {
  const nameWords = new Set(names.map(normalizeLookup).join(' ').split(' '))
  return normalizeLookup(query).split(' ').filter(word => !nameWords.has(word)).join(' ')
}

// Positive scores are matches. Prefer a named item or door over a location or
// a passing mention. The fallback lets people combine a name, place and grid.
export function rankLookup(query, names, locations = [], context = []) {
  const phrase = normalizeLookup(query)
  if (!phrase) return 0
  const words = phrase.split(' ')
  const score = fields => fields.filter(Boolean).map(normalizeLookup).reduce((best, field) => {
    if (field === phrase) return Math.max(best, 100)
    if (field.startsWith(phrase)) return Math.max(best, 80)
    if (field.includes(phrase)) return Math.max(best, 60)
    if (words.every(word => field.includes(word))) return Math.max(best, 40)
    return best
  }, 0)
  const named = score(names)
  if (named) return 200 + named
  const located = score(locations)
  if (located) return 100 + located
  const full = [...names, ...locations, ...context].filter(Boolean).map(normalizeLookup).join(' ')
  return words.every(word => full.includes(word)) ? 1 : 0
}
