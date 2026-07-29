import type { DrawerShape, DrawerSize, Part, Shelf, Store } from '../types'
import {
  CUSTOM_DEFAULT,
  CUSTOM_MAX,
  CUSTOM_MIN,
  PART_UNITS,
  SCHEMA_VERSION,
} from '../types'

const DRAWER_SIZES: DrawerSize[] = ['sm', 'md', 'lg', 'xl', 'custom']
const DRAWER_SHAPES: DrawerShape[] = ['square', 'wide']

function normalizeCustom(v: unknown): number {
  return typeof v === 'number' && v >= CUSTOM_MIN && v <= CUSTOM_MAX
    ? v
    : CUSTOM_DEFAULT
}

// 旧データ（unit / custom 無し）を読み込めるよう補完する
function normalizePart(part: Part): Part {
  return {
    ...part,
    unit: PART_UNITS.includes(part.unit) ? part.unit : '個',
    custom:
      part.custom && typeof part.custom === 'object' ? part.custom : {},
  }
}

// 旧データ（drawerSize / drawerShape / custom / unit 無し）を読み込めるよう正規化する
function normalizeShelf(shelf: Shelf): Shelf {
  const size = DRAWER_SIZES.includes(shelf.drawerSize) ? shelf.drawerSize : 'md'
  const shape = DRAWER_SHAPES.includes(shelf.drawerShape)
    ? shelf.drawerShape
    : 'square'
  return {
    ...shelf,
    drawerSize: size,
    drawerShape: shape,
    customW: normalizeCustom(shelf.customW),
    customH: normalizeCustom(shelf.customH),
    columnLabels:
      shelf.columnLabels && typeof shelf.columnLabels === 'object'
        ? shelf.columnLabels
        : {},
    hiddenColumns: Array.isArray(shelf.hiddenColumns) ? shelf.hiddenColumns : [],
    customColumns: Array.isArray(shelf.customColumns) ? shelf.customColumns : [],
    drawers: shelf.drawers.map((d) => ({
      ...d,
      name: typeof d.name === 'string' ? d.name : '',
      // 占有マス数の無い古いデータは1マス占有として読み込む
      rowSpan: typeof d.rowSpan === 'number' && d.rowSpan >= 1 ? d.rowSpan : 1,
      colSpan: typeof d.colSpan === 'number' && d.colSpan >= 1 ? d.colSpan : 1,
      parts: d.parts.map(normalizePart),
    })),
  }
}

// 保存先（ローカル保存 / API）を問わず、読み込んだ棚データを現行の形に揃える
export function normalizeShelves(shelves: Shelf[]): Shelf[] {
  return shelves.map(normalizeShelf)
}

export interface StorageRepository {
  load(): Promise<Shelf[]>
  save(shelves: Shelf[]): Promise<void>
  export(): Promise<string>
  import(json: string): Promise<Shelf[]>
}

export class QuotaExceededError extends Error {}
export class InvalidImportError extends Error {}

export function serialize(shelves: Shelf[]): string {
  const store: Store = { version: SCHEMA_VERSION, shelves }
  return JSON.stringify(store, null, 2)
}

export function deserialize(json: string): Shelf[] {
  let parsed: unknown
  try {
    parsed = JSON.parse(json)
  } catch {
    throw new InvalidImportError('JSON として解析できません')
  }
  const store = parsed as Partial<Store>
  if (typeof store.version !== 'number') {
    throw new InvalidImportError('version がありません')
  }
  if (store.version > SCHEMA_VERSION) {
    throw new InvalidImportError(`未対応のバージョンです: ${store.version}`)
  }
  if (!Array.isArray(store.shelves)) {
    throw new InvalidImportError('shelves が配列ではありません')
  }
  return normalizeShelves(store.shelves as Shelf[])
}
