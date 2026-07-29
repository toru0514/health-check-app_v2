import type { Drawer, Part, Shelf } from '../types'
import { drawerRect, rectContains, rectsIntersect, type Rect } from './grid'

// 2つの引き出しの中身（引き出し名とすべての部品）を入れ替える従来動作。
// 位置・占有範囲は動かさず、中身だけを交換する（同じ大きさどうし／収まらない場合のフォールバック）。
function swapContents(shelves: Shelf[], aId: string, bId: string): Shelf[] {
  let a: Drawer | undefined
  let b: Drawer | undefined
  for (const shelf of shelves) {
    for (const drawer of shelf.drawers) {
      if (drawer.id === aId) a = drawer
      else if (drawer.id === bId) b = drawer
    }
  }
  if (!a || !b) return shelves
  const from = a
  const to = b
  return shelves.map((shelf) => ({
    ...shelf,
    drawers: shelf.drawers.map((drawer) => {
      if (drawer.id === aId) return { ...drawer, name: to.name, parts: to.parts }
      if (drawer.id === bId) return { ...drawer, name: from.name, parts: from.parts }
      return drawer
    }),
  }))
}

// A を自分の大きさのまま B の位置へ移し、B（と Rt に重なる引き出し）を A の空けたマスへ移した
// 新しい Shelf を返す。占有範囲ごと位置を入れ替える（5.17）。収まらない／矩形に整わない場合は null。
function relocateSwap(shelf: Shelf, a: Drawer, b: Drawer): Shelf | null {
  const dr = b.row - a.row
  const dc = b.col - a.col
  const ra = drawerRect(a)
  const rt: Rect = { r0: ra.r0 + dr, c0: ra.c0 + dc, r1: ra.r1 + dr, c1: ra.c1 + dc }
  // A の移動先が棚の範囲内に収まること
  if (rt.r0 < 0 || rt.c0 < 0 || rt.r1 >= shelf.rows || rt.c1 >= shelf.cols) return null
  // 元の占有と移動先が重なるなら、単純な入れ替えにならないので不可
  if (rectsIntersect(ra, rt)) return null
  // 移動先に重なる引き出し（A 自身は重ならないので含まれない）
  const displaced = shelf.drawers.filter(
    (d) => d.id !== a.id && rectsIntersect(rt, drawerRect(d)),
  )
  // すべて移動先の矩形に完全に収まること（はみ出す相手があると整わない）
  if (!displaced.every((d) => rectContains(rt, drawerRect(d)))) return null

  const movedBack = new Set(displaced.map((d) => d.id))
  const drawers = shelf.drawers
    .map((d) => {
      if (d.id === a.id) return { ...d, row: d.row + dr, col: d.col + dc }
      if (movedBack.has(d.id)) return { ...d, row: d.row - dr, col: d.col - dc }
      return d
    })
    .sort((x, y) => x.row - y.row || x.col - y.col)
  return { ...shelf, drawers }
}

// 2つの引き出しをドラッグ＆ドロップで入れ替えた新しい Shelf[] を返す（5.17）。
// 同じ大きさどうしは中身だけ入れ替え、大きさが違うときは占有範囲ごと位置を入れ替える。
export function swapDrawers(
  shelves: Shelf[],
  aId: string,
  bId: string,
): Shelf[] {
  if (aId === bId) return shelves
  let host: Shelf | undefined
  let a: Drawer | undefined
  let b: Drawer | undefined
  for (const shelf of shelves) {
    for (const drawer of shelf.drawers) {
      if (drawer.id === aId) {
        a = drawer
        host = shelf
      } else if (drawer.id === bId) {
        b = drawer
      }
    }
  }
  if (!a || !b || !host) return shelves // どちらか欠けていれば no-op

  // 同じ大きさ、または別の棚どうし（このUIでは起きない）は中身だけ入れ替え
  const sameSize = a.rowSpan === b.rowSpan && a.colSpan === b.colSpan
  const sameShelf = host.drawers.some((d) => d.id === bId)
  if (sameSize || !sameShelf) return swapContents(shelves, aId, bId)

  const relocated = relocateSwap(host, a, b)
  if (!relocated) return swapContents(shelves, aId, bId) // 収まらない場合は中身のみ
  return shelves.map((s) => (s.id === host!.id ? relocated : s))
}

// partId を fromDrawerId から取り出し、toDrawerId の末尾に追加した新しい Shelf[] を返す。
export function movePart(
  shelves: Shelf[],
  partId: string,
  fromDrawerId: string,
  toDrawerId: string,
): Shelf[] {
  // 対象部品を探す
  let moving: Part | undefined
  for (const shelf of shelves) {
    for (const drawer of shelf.drawers) {
      if (drawer.id === fromDrawerId) {
        moving = drawer.parts.find((p) => p.id === partId)
      }
    }
  }
  if (!moving) return shelves // no-op

  const found = moving
  return shelves.map((shelf) => ({
    ...shelf,
    drawers: shelf.drawers.map((drawer) => {
      if (drawer.id === fromDrawerId) {
        return { ...drawer, parts: drawer.parts.filter((p) => p.id !== partId) }
      }
      if (drawer.id === toDrawerId) {
        return { ...drawer, parts: [...drawer.parts, found] }
      }
      return drawer
    }),
  }))
}
