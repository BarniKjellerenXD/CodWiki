// Mission-specific starts only. The survey and walkthroughs are one publisher.
// Additional accounts corroborate landmarks, not independent point coordinates.
const starts = [
  ['Silent Ledger', 'F5', 'Cheongun Village, near Heavenly Luck Casino.', 'cheongun-village', 'ledger-start'],
  ['Critical Extraction', 'G5', 'Wooded slope by Expressway No. 1 on the hospital approach.'],
  ['Fallen Ember', 'H5', 'Expressway tunnel south of Compound Delta, near the reactor.'],
  ['Shopping Hacks', 'H6', 'Inside a tram car at NuriGO Mall.', 'nurigo-mall', 'mall-grid-starts'],
  ['Grid Assault', 'G6', 'In a corridor beneath The Grid.', 'the-grid', 'mall-grid-starts'],
  ['Iron Citadel', 'B7', 'Forest trail south of Chang-san Air Base.'],
]
const slug = name => name.toLowerCase().replaceAll(' ', '-')
export const startSources = {
  'start-survey': { label: 'COD Central · Hajin deployment survey, 31 Oct', url: 'https://codcentral.net/blog/mw4-dmz-spawn-locations/', type: 'guide' },
  'ledger-start': { label: 'Mission Key · Silent Ledger', url: 'https://missionkey.io/mw4/dmz/objectives/story-missions/silent-ledger/', type: 'guide' },
  'mall-grid-starts': { label: 'Player report · Shopping Hacks and Grid Assault starts', url: 'https://www.reddit.com/r/DMZ/comments/1xwmmi0/shopping_hacks_spawn_is_too_close_to_grid_assault/', type: 'reddit' },
  ...Object.fromEntries(starts.map(([name]) => ['start-' + slug(name), {
    label: 'COD Central · ' + name, url: 'https://codcentral.net/blog/mw4-dmz-operation-' + slug(name) + '/', type: 'guide',
  }])),
}
export const startReports = starts.map(([name, square, where, anchor = null, context]) => ({
  id: 'story-start-' + slug(name), type: 'infil', name: name + ' · Story start',
  anchor, gridOnly: true, squares: [square], where: where + ' Neutral Story Mission only.',
  confidence: 'reported', sources: ['start-survey', 'start-' + slug(name)], ...(context ? { context: [context] } : {}),
}))
