import type { MapFilter } from './map'

export interface FieldFilter extends MapFilter {
  group: string
  type?: string
  parent?: string
  symbol?: string
}
