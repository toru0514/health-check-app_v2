import { useMemo, useState } from 'react'
import type { Shelf } from '../types'

interface Props {
  shelves: Shelf[]
  fromDrawerId: string
  onConfirm: (targetDrawerId: string) => void
  onCancel: () => void
}

export function MoveDialog({ shelves, fromDrawerId, onConfirm, onCancel }: Props) {
  const [shelfId, setShelfId] = useState(shelves[0]?.id ?? '')
  const shelf = useMemo(
    () => shelves.find((s) => s.id === shelfId),
    [shelves, shelfId],
  )
  const targets = (shelf?.drawers ?? []).filter((d) => d.id !== fromDrawerId)
  const [drawerId, setDrawerId] = useState(targets[0]?.id ?? '')
  const effectiveTarget = targets.find((d) => d.id === drawerId)
    ? drawerId
    : (targets[0]?.id ?? '')

  return (
    <div className="move-dialog">
      <label>移動先の棚
        <select
          value={shelfId}
          onChange={(e) => {
            setShelfId(e.target.value)
            setDrawerId('')
          }}
        >
          {shelves.map((s) => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>
      </label>
      <label>移動先の引き出し
        <select value={effectiveTarget} onChange={(e) => setDrawerId(e.target.value)}>
          {targets.map((d) => (
            <option key={d.id} value={d.id}>
              行{d.row + 1} 列{d.col + 1}
            </option>
          ))}
        </select>
      </label>
      <div className="actions">
        <button type="button" onClick={() => onConfirm(effectiveTarget)} disabled={!effectiveTarget}>
          移動
        </button>
        <button type="button" onClick={onCancel}>キャンセル</button>
      </div>
    </div>
  )
}
