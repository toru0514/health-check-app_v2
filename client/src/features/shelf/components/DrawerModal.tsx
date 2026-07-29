import { useState } from 'react'
import type { Part, Shelf } from '../types'
import { PartForm } from './PartForm'
import { MoveDialog } from './MoveDialog'

interface Props {
  shelves: Shelf[]
  drawerId: string
  onUpdatePart: (partId: string, values: Omit<Part, 'id'>) => void
  onRemovePart: (partId: string) => void
  onMovePart: (partId: string, targetDrawerId: string) => void
  onClose: () => void
}

type Mode =
  | { kind: 'list' }
  | { kind: 'edit'; part: Part }
  | { kind: 'move'; part: Part }

export function DrawerModal({
  shelves,
  drawerId,
  onUpdatePart,
  onRemovePart,
  onMovePart,
  onClose,
}: Props) {
  const drawer = shelves
    .flatMap((s) => s.drawers)
    .find((d) => d.id === drawerId)
  const [mode, setMode] = useState<Mode>({ kind: 'list' })
  if (!drawer) return null

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <header>
          <h2>引き出しの中身</h2>
          <button type="button" onClick={onClose}>×</button>
        </header>

        {mode.kind === 'list' && (
          <ul className="part-list">
            {drawer.parts.map((part) => (
              <li key={part.id}>
                {part.imageDataUrl && (
                  <img src={part.imageDataUrl} alt="" width={48} />
                )}
                <span>{part.name}</span>
                <span>{part.model}</span>
                <span>{part.partNumber}</span>
                <span>{part.quantity}{part.unit}</span>
                <button type="button" onClick={() => setMode({ kind: 'edit', part })}>編集</button>
                <button type="button" onClick={() => setMode({ kind: 'move', part })}>移動</button>
                <button type="button" onClick={() => onRemovePart(part.id)}>削除</button>
              </li>
            ))}
          </ul>
        )}

        {mode.kind === 'edit' && (
          <PartForm
            initial={mode.part}
            onSubmit={(v) => {
              onUpdatePart(mode.part.id, v)
              setMode({ kind: 'list' })
            }}
            onCancel={() => setMode({ kind: 'list' })}
          />
        )}

        {mode.kind === 'move' && (
          <MoveDialog
            shelves={shelves}
            fromDrawerId={drawerId}
            onConfirm={(target) => {
              onMovePart(mode.part.id, target)
              setMode({ kind: 'list' })
            }}
            onCancel={() => setMode({ kind: 'list' })}
          />
        )}
      </div>
    </div>
  )
}
