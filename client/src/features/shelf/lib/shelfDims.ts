import type { DrawerSize, Shelf } from '../types'

// 引き出し1マスの物理サイズ(rem)。サイズ・形・カスタムを反映する。
// マップ（俯瞰）での棚どうしの大小比較の元データ。詳細表示では使わない。
const CELL_REM: Record<Exclude<DrawerSize, 'custom'>, number> = {
  sm: 2.1,
  md: 2.8,
  lg: 3.9,
  xl: 5.2,
}
// 横長のときは高さはそのまま、幅をこの倍率で広げる
const WIDE_RATIO = 1.9

export function drawerDimsRem(shelf: Shelf): { w: number; h: number } {
  if (shelf.drawerSize === 'custom') {
    return { w: shelf.customW, h: shelf.customH }
  }
  const h = CELL_REM[shelf.drawerSize]
  const w = shelf.drawerShape === 'wide' ? h * WIDE_RATIO : h
  return { w, h }
}
