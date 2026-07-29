import type { Drawer, Shelf } from '../types'
import { createDrawer } from './factory'

// 占有範囲を表す矩形（行・列とも両端を含む inclusive）
export interface Rect {
  r0: number
  c0: number
  r1: number
  c1: number
}

// 引き出しの占有範囲を矩形で返す
export function drawerRect(d: Drawer): Rect {
  return {
    r0: d.row,
    c0: d.col,
    r1: d.row + d.rowSpan - 1,
    c1: d.col + d.colSpan - 1,
  }
}

export function rectsIntersect(a: Rect, b: Rect): boolean {
  return a.r0 <= b.r1 && b.r0 <= a.r1 && a.c0 <= b.c1 && b.c0 <= a.c1
}

// inner が outer に完全に収まるか
export function rectContains(outer: Rect, inner: Rect): boolean {
  return (
    inner.r0 >= outer.r0 &&
    inner.c0 >= outer.c0 &&
    inner.r1 <= outer.r1 &&
    inner.c1 <= outer.c1
  )
}

function intersects(a: Rect, b: Rect): boolean {
  return rectsIntersect(a, b)
}

function union(a: Rect, b: Rect): Rect {
  return {
    r0: Math.min(a.r0, b.r0),
    c0: Math.min(a.c0, b.c0),
    r1: Math.max(a.r1, b.r1),
    c1: Math.max(a.c1, b.c1),
  }
}

function rectEq(a: Rect, b: Rect): boolean {
  return a.r0 === b.r0 && a.c0 === b.c0 && a.r1 === b.r1 && a.c1 === b.c1
}

// 2マスの位置から、両端を含む正規化済みの矩形を作る
export function rectFromCells(
  a: { row: number; col: number },
  b: { row: number; col: number },
): Rect {
  return {
    r0: Math.min(a.row, b.row),
    c0: Math.min(a.col, b.col),
    r1: Math.max(a.row, b.row),
    c1: Math.max(a.col, b.col),
  }
}

// 矩形を、交差するすべての引き出しの占有範囲を含むよう広げる（結果は常に矩形・安定するまで反復）
export function expandRegion(shelf: Shelf, rect: Rect): Rect {
  let r = rect
  let changed = true
  while (changed) {
    changed = false
    for (const d of shelf.drawers) {
      const dr = drawerRect(d)
      if (intersects(r, dr)) {
        const u = union(r, dr)
        if (!rectEq(u, r)) {
          r = u
          changed = true
        }
      }
    }
  }
  return r
}

// 矩形と占有範囲が交差する引き出し
export function drawersInRect(shelf: Shelf, rect: Rect): Drawer[] {
  return shelf.drawers.filter((d) => intersects(rect, drawerRect(d)))
}

// 結合範囲に左上以外の中身（部品）があるか（確認ダイアログ要否の判定に使う）
export function mergeNeedsConfirm(shelf: Shelf, rect0: Rect): boolean {
  const rect = expandRegion(shelf, rect0)
  return drawersInRect(shelf, rect).some(
    (d) => !(d.row === rect.r0 && d.col === rect.c0) && d.parts.length > 0,
  )
}

// rect0 を矩形に広げ、範囲内の引き出しを1つに結合した Shelf を返す。
// 左上マスの引き出しを主とし、その識別子・名前・通し番号を引き継ぐ。
// 範囲内の部品は読み順（左上→右）にすべて主へまとめ、主以外の引き出しは取り除く。
export function mergeDrawers(shelf: Shelf, rect0: Rect): Shelf {
  const rect = expandRegion(shelf, rect0)
  const inside = drawersInRect(shelf, rect)
  if (inside.length <= 1) return shelf // 結合する相手が無い
  const head = inside.find((d) => d.row === rect.r0 && d.col === rect.c0)
  if (!head) return shelf
  const ordered = [...inside].sort((a, b) => a.row - b.row || a.col - b.col)
  const parts = ordered.flatMap((d) => d.parts)
  const merged: Drawer = {
    ...head,
    row: rect.r0,
    col: rect.c0,
    rowSpan: rect.r1 - rect.r0 + 1,
    colSpan: rect.c1 - rect.c0 + 1,
    parts,
  }
  const removed = new Set(inside.filter((d) => d !== head).map((d) => d.id))
  const drawers = shelf.drawers
    .filter((d) => !removed.has(d.id))
    .map((d) => (d.id === head.id ? merged : d))
  drawers.sort((a, b) => a.row - b.row || a.col - b.col)
  return { ...shelf, drawers }
}

// 結合済みの引き出しを左上1マスへ戻し、空いたマスを新しい空引き出しで埋めた Shelf を返す。
// 部品は左上の引き出しに残る。
export function splitDrawer(shelf: Shelf, drawerId: string): Shelf {
  const target = shelf.drawers.find((d) => d.id === drawerId)
  if (!target || (target.rowSpan === 1 && target.colSpan === 1)) return shelf
  const rect = drawerRect(target)
  const head: Drawer = { ...target, rowSpan: 1, colSpan: 1 }
  const added: Drawer[] = []
  for (let r = rect.r0; r <= rect.r1; r++)
    for (let c = rect.c0; c <= rect.c1; c++) {
      if (r === target.row && c === target.col) continue
      added.push(createDrawer(r, c))
    }
  const drawers = shelf.drawers.map((d) => (d.id === drawerId ? head : d))
  drawers.push(...added)
  drawers.sort((a, b) => a.row - b.row || a.col - b.col)
  return { ...shelf, drawers }
}
