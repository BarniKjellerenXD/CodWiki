import { byUid, recordPath } from '#shared/dmz-field.mjs'
import { KEY_MOVED } from '#shared/dmz-keys.mjs'

type RecordRow = NonNullable<ReturnType<typeof byUid>>

export function useDmzRecord() {
  const route = useRoute()
  const router = useRouter()
  const ready = ref(false)
  const openedHere = ref(false)
  const record = computed(() => {
    if (!ready.value) return
    const id = route.hash.slice(1)
    const key = id.slice(4)
    if (id.startsWith('key-') && Object.hasOwn(KEY_MOVED, key)) return byUid('key-' + KEY_MOVED[key as keyof typeof KEY_MOVED])
    const match = byUid(id)
    if (match && match.kind !== 'boss') return match
  })
  function open(row: RecordRow | undefined) {
    if (!row) return
    if (row.href || row.kind === 'boss') return navigateTo(recordPath(row))
    if (record.value) return router.replace({ query: route.query, hash: '#' + row.uid })
    openedHere.value = true
    return router.push({ query: route.query, hash: '#' + row.uid })
  }
  function close() {
    if (!record.value) return
    if (openedHere.value) router.back()
    else router.replace({ query: route.query, hash: '' })
  }
  watch(record, value => { if (!value) openedHere.value = false })
  onMounted(() => { ready.value = true })
  return { record, open, close }
}
