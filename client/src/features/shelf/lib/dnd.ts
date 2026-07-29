import type { DragEvent } from 'react'

// 棚詳細でのドラッグ＆ドロップ（5.17）。ドロップ先は常に「引き出し」。
// - drawer: 引き出し単位の入れ替え（中身ごと交換）
// - part:   部品単位の移動（移動先の末尾へ追加）
export type DragPayload =
  | { kind: 'drawer'; drawerId: string }
  | { kind: 'part'; partId: string; fromDrawerId: string }

// 他アプリのドロップと混ざらないよう独自MIMEで運ぶ
const MIME = 'application/x-partskeeper'

export function setDragPayload(e: DragEvent, payload: DragPayload) {
  e.dataTransfer.setData(MIME, JSON.stringify(payload))
  e.dataTransfer.effectAllowed = 'move'
}

// dragover 中は getData が空になるブラウザがあるため、受け入れ可否は types で判定する
export function isDragPayload(e: DragEvent): boolean {
  return e.dataTransfer.types.includes(MIME)
}

function getDragPayload(e: DragEvent): DragPayload | null {
  const raw = e.dataTransfer.getData(MIME)
  if (!raw) return null
  try {
    return JSON.parse(raw) as DragPayload
  } catch {
    return null
  }
}

export interface DropHandlers {
  onSwapDrawers: (a: string, b: string) => void
  onMovePart: (partId: string, fromDrawerId: string, toDrawerId: string) => void
}

// 引き出し（行 or マス）にドロップされたときの振り分け。同じ引き出しへのドロップは何もしない。
export function handleDropOnDrawer(
  e: DragEvent,
  targetDrawerId: string,
  handlers: DropHandlers,
) {
  const payload = getDragPayload(e)
  if (!payload) return
  e.preventDefault()
  if (payload.kind === 'drawer') {
    if (payload.drawerId !== targetDrawerId) {
      handlers.onSwapDrawers(payload.drawerId, targetDrawerId)
    }
  } else {
    if (payload.fromDrawerId !== targetDrawerId) {
      handlers.onMovePart(payload.partId, payload.fromDrawerId, targetDrawerId)
    }
  }
}
