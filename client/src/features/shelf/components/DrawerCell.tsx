import { useState } from 'react'
import type { Drawer } from '../types'
import {
  handleDropOnDrawer,
  isDragPayload,
  setDragPayload,
  type DropHandlers,
} from '../lib/dnd'

interface Props {
  drawer: Drawer
  seq: number      // 引き出しの通し番号（セルに表示）
  fullId: string   // 棚ラベル付きの完全なID（例: "A-1", ツールチップ用）
  highlighted: boolean
  selected?: boolean
  style?: React.CSSProperties // 格子上の配置（占有範囲ぶんの span）
  onOpen: () => void
  onSelect?: () => void
  dnd?: DropHandlers // ドラッグ＆ドロップ（5.17）。未指定ならD&Dなし。
  // 区画を編集（5.18）。mergeMode 中は通常の開く／選択／入れ替えを行わない。
  mergeMode?: boolean
  regionActive?: boolean // 結合範囲の選択中にハイライト
  onRegionStart?: () => void
  onRegionEnter?: () => void
}

export function DrawerCell({
  drawer,
  seq,
  fullId,
  highlighted,
  selected = false,
  style,
  onOpen,
  onSelect,
  dnd,
  mergeMode = false,
  regionActive = false,
  onRegionStart,
  onRegionEnter,
}: Props) {
  const hasParts = drawer.parts.length > 0
  // 引き出し内の先頭の写真をマスに表示する（5.4）
  const photo = drawer.parts.find((p) => p.imageDataUrl)?.imageDataUrl ?? null
  const spanning = drawer.rowSpan > 1 || drawer.colSpan > 1
  const [over, setOver] = useState(false)
  const [dragging, setDragging] = useState(false)

  if (mergeMode) {
    return (
      <button
        type="button"
        style={style}
        className={
          'drawer-cell merge-mode' +
          (hasParts ? ' filled' : '') +
          (photo ? ' has-photo' : '') +
          (spanning ? ' spanning' : '') +
          (regionActive ? ' region-active' : '')
        }
        title={fullId}
        onMouseDown={(e) => {
          e.preventDefault()
          onRegionStart?.()
        }}
        onMouseEnter={() => onRegionEnter?.()}
      >
        {photo && <img className="drawer-photo" src={photo} alt="" />}
        <span className="seq">{seq}</span>
        {spanning && (
          <span className="span-badge">{drawer.colSpan}×{drawer.rowSpan}</span>
        )}
      </button>
    )
  }

  return (
    <button
      type="button"
      style={style}
      className={
        'drawer-cell' +
        (highlighted ? ' highlight' : '') +
        (hasParts ? ' filled' : '') +
        (photo ? ' has-photo' : '') +
        (spanning ? ' spanning' : '') +
        (selected ? ' selected' : '') +
        (over ? ' drag-over' : '') +
        (dragging ? ' dragging' : '')
      }
      onClick={onOpen}
      onContextMenu={(e) => {
        e.preventDefault()
        onSelect?.()
      }}
      title={fullId}
      draggable={!!dnd}
      onDragStart={(e) => {
        if (!dnd) return
        setDragPayload(e, { kind: 'drawer', drawerId: drawer.id })
        setDragging(true)
      }}
      onDragEnd={() => setDragging(false)}
      onDragOver={(e) => {
        if (!dnd || !isDragPayload(e)) return
        e.preventDefault()
        setOver(true)
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        setOver(false)
        if (dnd) handleDropOnDrawer(e, drawer.id, dnd)
      }}
    >
      {photo && <img className="drawer-photo" src={photo} alt="" />}
      <span className="seq">{seq}</span>
      {spanning && (
        <span className="span-badge">{drawer.colSpan}×{drawer.rowSpan}</span>
      )}
    </button>
  )
}
