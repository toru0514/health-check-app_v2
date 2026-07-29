import { newId } from './ids'
import {
  CUSTOM_DEFAULT,
  type Drawer,
  type DrawerShape,
  type DrawerSize,
  type Part,
  type Shelf,
} from '../types'

export function createPart(init: Partial<Part> = {}): Part {
  return {
    id: newId(),
    name: '',
    model: '',
    partNumber: '',
    quantity: 0,
    unit: '個',
    memo: '',
    imageDataUrl: null,
    custom: {},
    ...init,
  }
}

export function createDrawer(row: number, col: number): Drawer {
  return { id: newId(), name: '', row, col, rowSpan: 1, colSpan: 1, parts: [] }
}

export function createShelf(
  name: string,
  rows: number,
  cols: number,
  drawerSize: DrawerSize = 'md',
  drawerShape: DrawerShape = 'square',
  customW: number = CUSTOM_DEFAULT,
  customH: number = CUSTOM_DEFAULT,
): Shelf {
  const drawers: Drawer[] = []
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      drawers.push(createDrawer(row, col))
    }
  }
  return {
    id: newId(),
    name,
    rows,
    cols,
    drawerSize,
    drawerShape,
    customW,
    customH,
    columnLabels: {},
    hiddenColumns: [],
    customColumns: [],
    drawers,
  }
}

// 既存引き出しの id を維持しつつ rows×cols へ。
// 左上マスが範囲内の引き出しは残し、占有マス数は範囲内に収まるよう縮める。
// 占有に隠れていない空きマスは空 Drawer を新規生成して埋める。
export function resizeShelf(shelf: Shelf, rows: number, cols: number): Shelf {
  const kept: Drawer[] = []
  const covered = new Set<string>()
  for (const d of shelf.drawers) {
    if (d.row >= rows || d.col >= cols) continue // 左上が範囲外 → 削除
    const rowSpan = Math.min(d.rowSpan, rows - d.row)
    const colSpan = Math.min(d.colSpan, cols - d.col)
    const clipped = { ...d, rowSpan, colSpan }
    kept.push(clipped)
    for (let r = d.row; r < d.row + rowSpan; r++)
      for (let c = d.col; c < d.col + colSpan; c++) covered.add(`${r}:${c}`)
  }
  for (let row = 0; row < rows; row++)
    for (let col = 0; col < cols; col++)
      if (!covered.has(`${row}:${col}`)) kept.push(createDrawer(row, col))
  kept.sort((a, b) => a.row - b.row || a.col - b.col)
  return { ...shelf, rows, cols, drawers: kept }
}
