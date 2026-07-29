import { useEffect, useState } from 'react'
import type { Shelf } from '../types'
import { drawerLabel, drawerSeq } from '../lib/labels'
import { drawerRect, rectFromCells, type Rect } from '../lib/grid'
import type { DropHandlers } from '../lib/dnd'
import { DrawerCell } from './DrawerCell'

// 詳細表示の引き出しはサイズ設定に依存せず一律。大小は俯瞰マップ側で表現する。
const DETAIL_CELL = '3.5rem'

interface Props {
  shelf: Shelf
  letter: string
  matchedDrawerIds: Set<string>
  selectedDrawerId?: string | null
  onOpenDrawer: (drawerId: string) => void
  onSelectDrawer?: (drawerId: string) => void
  dnd?: DropHandlers // 引き出しの入れ替え・部品の移動（5.17）
  // 区画を編集（5.18）。指定時はマスをまたいで結合、結合済みをクリックで分割。
  mergeMode?: boolean
  onMerge?: (rect: Rect) => void
  onSplit?: (drawerId: string) => void
}

function inRect(rect: Rect, row: number, col: number): boolean {
  return row >= rect.r0 && row <= rect.r1 && col >= rect.c0 && col <= rect.c1
}

export function ShelfGrid({
  shelf,
  letter,
  matchedDrawerIds,
  selectedDrawerId,
  onOpenDrawer,
  onSelectDrawer,
  dnd,
  mergeMode = false,
  onMerge,
  onSplit,
}: Props) {
  // 結合範囲のドラッグ選択（左上マス起点 anchor と現在の focus）
  const [anchor, setAnchor] = useState<{ row: number; col: number } | null>(null)
  const [focus, setFocus] = useState<{ row: number; col: number } | null>(null)

  // ドラッグ確定（どこで離しても拾えるよう window で監視）
  useEffect(() => {
    if (!mergeMode) return
    const onUp = () => {
      if (!anchor || !focus) {
        setAnchor(null)
        setFocus(null)
        return
      }
      const sameCell = anchor.row === focus.row && anchor.col === focus.col
      if (sameCell) {
        // 同じマスで離したら、結合済みなら分割
        const d = shelf.drawers.find(
          (x) => x.row === anchor.row && x.col === anchor.col,
        )
        if (d && (d.rowSpan > 1 || d.colSpan > 1)) onSplit?.(d.id)
      } else {
        onMerge?.(rectFromCells(anchor, focus))
      }
      setAnchor(null)
      setFocus(null)
    }
    window.addEventListener('mouseup', onUp)
    return () => window.removeEventListener('mouseup', onUp)
  }, [mergeMode, anchor, focus, shelf.drawers, onMerge, onSplit])

  // 棚やモードが変わったら選択中の範囲を解除
  useEffect(() => {
    setAnchor(null)
    setFocus(null)
  }, [shelf.id, mergeMode])

  // ドラッグ中にハイライトする範囲（anchor と focus の引き出しを含む外接矩形）
  let region: Rect | null = null
  if (mergeMode && anchor && focus) {
    const a = shelf.drawers.find((d) => d.row === anchor.row && d.col === anchor.col)
    const f = shelf.drawers.find((d) => d.row === focus.row && d.col === focus.col)
    if (a && f) {
      const ar = drawerRect(a)
      const fr = drawerRect(f)
      region = {
        r0: Math.min(ar.r0, fr.r0),
        c0: Math.min(ar.c0, fr.c0),
        r1: Math.max(ar.r1, fr.r1),
        c1: Math.max(ar.c1, fr.c1),
      }
    }
  }

  return (
    <div
      className={`shelf-grid${mergeMode ? ' merge-mode' : ''}`}
      style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${shelf.cols}, ${DETAIL_CELL})`,
        gridTemplateRows: `repeat(${shelf.rows}, ${DETAIL_CELL})`,
        gap: '7px',
      }}
    >
      {shelf.drawers.map((drawer) => {
        const seq = drawerSeq(shelf, drawer)
        const cellStyle: React.CSSProperties = {
          gridColumn: `${drawer.col + 1} / span ${drawer.colSpan}`,
          gridRow: `${drawer.row + 1} / span ${drawer.rowSpan}`,
        }
        return (
          <DrawerCell
            key={drawer.id}
            drawer={drawer}
            seq={seq}
            fullId={drawerLabel(letter, seq)}
            highlighted={matchedDrawerIds.has(drawer.id)}
            selected={selectedDrawerId === drawer.id}
            style={cellStyle}
            onOpen={() => onOpenDrawer(drawer.id)}
            onSelect={() => onSelectDrawer?.(drawer.id)}
            dnd={dnd}
            mergeMode={mergeMode}
            regionActive={!!region && inRect(region, drawer.row, drawer.col)}
            onRegionStart={() => {
              setAnchor({ row: drawer.row, col: drawer.col })
              setFocus({ row: drawer.row, col: drawer.col })
            }}
            onRegionEnter={() => {
              if (anchor) setFocus({ row: drawer.row, col: drawer.col })
            }}
          />
        )
      })}
    </div>
  )
}
