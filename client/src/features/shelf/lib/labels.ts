import type { Drawer, Shelf } from '../types'

// 棚の追加順から英字ラベルを作る。0 -> A, 25 -> Z, 26 -> AA ...
export function shelfLetter(index: number): string {
  let n = index
  let s = ''
  do {
    s = String.fromCharCode(65 + (n % 26)) + s
    n = Math.floor(n / 26) - 1
  } while (n >= 0)
  return s
}

// 左上から右へ、行ごとに 1,2,3... と数える引き出しの通し番号
export function drawerSeq(shelf: Shelf, drawer: Drawer): number {
  return drawer.row * shelf.cols + drawer.col + 1
}

// 棚ラベルと通し番号を組み合わせた引き出しID（例: "A-1"）
export function drawerLabel(letter: string, seq: number): string {
  return `${letter}-${seq}`
}
