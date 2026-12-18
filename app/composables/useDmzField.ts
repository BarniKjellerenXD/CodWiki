import { tradedRewards } from '#shared/dmz-resupply.mjs'
import { normalizeLevels, upgradeRequirements } from '#shared/dmz-upgrades.mjs'

const storage = 'codwiki-dmz-field-v1'
type RecordState = { saved: string[], traded: string[], levels: Record<string, number> }
const empty = () => ({ saved: [], traded: [], levels: normalizeLevels({}) })

export function useDmzField() {
  const state = useState<RecordState>(storage, empty)
  const ready = useState('dmz-field-loaded', () => false)
  const failed = useState('dmz-field-failed', () => false)
  onMounted(() => {
    if (ready.value) return
    try {
      const record = JSON.parse(localStorage.getItem(storage) || '{}')
      state.value = {
        saved: Array.isArray(record?.saved) ? [...new Set<string>(record.saved.filter((x: unknown) => typeof x === 'string' && /^(key|item|trait|boss)-[a-z0-9-]+$/.test(x)))] : [],
        traded: tradedRewards(record?.traded),
        levels: normalizeLevels(record?.levels),
      }
    } catch { state.value = empty() }
    ready.value = true
  })
  const save = (next: RecordState) => {
    state.value = next
    try { localStorage.setItem(storage, JSON.stringify(next)); failed.value = false } catch { failed.value = true }
  }
  const saved = computed(() => state.value.saved)
  const traded = computed(() => state.value.traded)
  const levels = computed(() => state.value.levels)
  const required = computed(() => upgradeRequirements(levels.value))
  function toggle(key: string) {
    save({ ...state.value, saved: saved.value.includes(key) ? saved.value.filter(x => x !== key) : [key, ...saved.value] })
  }
  function toggleTrade(uid: string) {
    const values = traded.value.includes(uid) ? traded.value.filter(x => x !== uid) : [...traded.value, uid]
    save({ ...state.value, traded: tradedRewards(values) })
  }
  function setLevel(line: string, level: number) {
    save({ ...state.value, levels: normalizeLevels({ ...levels.value, [line]: level }) })
  }
  return { saved, levels, required, toggle, setLevel, traded, toggleTrade, ready, failed }
}
