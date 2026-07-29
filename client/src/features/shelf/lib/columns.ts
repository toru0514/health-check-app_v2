import { newId } from './ids'
import type { CustomColumn, Part, Shelf } from '../types'

// 既定のテキスト列（型付きの Part フィールドに対応）。
type BuiltinKey = 'name' | 'model' | 'partNumber'

export const BUILTIN_TEXT_COLUMNS: { key: BuiltinKey; label: string }[] = [
  { key: 'name', label: '部品名' },
  { key: 'model', label: '型式' },
  { key: 'partNumber', label: '品番' },
]

// 一覧に表示する1つのテキスト列。
export type TextColumn =
  | { kind: 'builtin'; key: BuiltinKey; label: string }
  | { kind: 'custom'; id: string; label: string }

// 棚の設定から、表示すべきテキスト列を順に組み立てる。
export function visibleTextColumns(shelf: Shelf): TextColumn[] {
  const hidden = shelf.hiddenColumns ?? []
  const builtin: TextColumn[] = BUILTIN_TEXT_COLUMNS.filter(
    (c) => !hidden.includes(c.key),
  ).map((c) => ({
    kind: 'builtin',
    key: c.key,
    label: shelf.columnLabels?.[c.key] || c.label,
  }))
  const custom: TextColumn[] = (shelf.customColumns ?? []).map((c) => ({
    kind: 'custom',
    id: c.id,
    label: c.name,
  }))
  return [...builtin, ...custom]
}

// 非表示にしている既定列（復元用）。
export function hiddenBuiltins(shelf: Shelf): { key: BuiltinKey; label: string }[] {
  const hidden = shelf.hiddenColumns ?? []
  return BUILTIN_TEXT_COLUMNS.filter((c) => hidden.includes(c.key))
}

// 部品からその列の値を取り出す。
export function partTextValue(part: Part, col: TextColumn): string {
  if (col.kind === 'builtin') return part[col.key]
  return part.custom?.[col.id] ?? ''
}

// その列を value に更新するための Part パッチを返す。
export function partTextPatch(
  part: Part,
  col: TextColumn,
  value: string,
): Partial<Part> {
  if (col.kind === 'builtin') return { [col.key]: value }
  return { custom: { ...part.custom, [col.id]: value } }
}

// --- 棚（列設定）の純粋な変換 ---

export function addCustomColumn(shelf: Shelf): Shelf {
  const col: CustomColumn = { id: newId(), name: '新しい列' }
  return { ...shelf, customColumns: [...(shelf.customColumns ?? []), col] }
}

export function renameColumn(shelf: Shelf, col: TextColumn, name: string): Shelf {
  if (col.kind === 'builtin') {
    return { ...shelf, columnLabels: { ...shelf.columnLabels, [col.key]: name } }
  }
  return {
    ...shelf,
    customColumns: (shelf.customColumns ?? []).map((c) =>
      c.id === col.id ? { ...c, name } : c,
    ),
  }
}

export function deleteColumn(shelf: Shelf, col: TextColumn): Shelf {
  if (col.kind === 'builtin') {
    // 既定列は非表示にする（値は保持）
    const hidden = shelf.hiddenColumns ?? []
    if (hidden.includes(col.key)) return shelf
    return { ...shelf, hiddenColumns: [...hidden, col.key] }
  }
  // カスタム列は完全に削除し、各部品の値も取り除く
  return {
    ...shelf,
    customColumns: (shelf.customColumns ?? []).filter((c) => c.id !== col.id),
    drawers: shelf.drawers.map((d) => ({
      ...d,
      parts: d.parts.map((p) => {
        if (p.custom?.[col.id] === undefined) return p
        const { [col.id]: _drop, ...rest } = p.custom
        return { ...p, custom: rest }
      }),
    })),
  }
}

export function restoreBuiltin(shelf: Shelf, key: string): Shelf {
  return {
    ...shelf,
    hiddenColumns: (shelf.hiddenColumns ?? []).filter((k) => k !== key),
  }
}
