export const SCHEMA_VERSION = 3

export type DrawerSize = 'sm' | 'md' | 'lg' | 'xl' | 'custom'
export type DrawerShape = 'square' | 'wide'

// 数量の単位
export type PartUnit = '個' | '式' | '本' | 'セット'
export const PART_UNITS: PartUnit[] = ['個', '式', '本', 'セット']

// カスタムサイズ（マスの幅・高さ, rem）の既定値と許容範囲
export const CUSTOM_DEFAULT = 4
export const CUSTOM_MIN = 1.5
export const CUSTOM_MAX = 14

// ユーザーが棚ごとに追加できるテキスト列
export interface CustomColumn {
  id: string
  name: string
}

export interface Part {
  id: string
  name: string
  model: string        // 型式
  partNumber: string   // 品番
  quantity: number
  unit: PartUnit       // 数量の単位（個 / 式）
  memo: string
  imageDataUrl: string | null
  custom: Record<string, string> // カスタム列ID → 値
}

export interface Drawer {
  id: string
  name: string   // 引き出し名（任意）
  row: number    // 占有範囲の左上マスの行
  col: number    // 占有範囲の左上マスの列
  rowSpan: number // 占有する行数（既定1。複数マスにまたがる引き出しで2以上）
  colSpan: number // 占有する列数（既定1）
  parts: Part[]
}

export interface Shelf {
  id: string
  name: string
  rows: number
  cols: number
  drawerSize: DrawerSize    // 引き出しの大きさ（棚単位）
  drawerShape: DrawerShape  // 引き出しの形（正方形 / 横長, 棚単位）
  customW: number           // drawerSize==='custom' のときのマス幅(rem)
  customH: number           // drawerSize==='custom' のときのマス高さ(rem)
  // --- 一覧テーブルの列設定（棚単位） ---
  columnLabels: Record<string, string> // 既定テキスト列(name/model/partNumber)の表示名の上書き
  hiddenColumns: string[]              // 非表示にした既定テキスト列のキー
  customColumns: CustomColumn[]        // 追加したカスタムテキスト列
  drawers: Drawer[]
}

export interface Store {
  version: number
  shelves: Shelf[]
}
