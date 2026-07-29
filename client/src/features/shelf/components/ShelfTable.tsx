import { useEffect, useRef, useState } from 'react'
import { PART_UNITS, type Part, type Shelf } from '../types'
import { drawerLabel, drawerSeq } from '../lib/labels'
import { fileToResizedDataUrl } from '../lib/image'
import {
  hiddenBuiltins,
  partTextPatch,
  partTextValue,
  visibleTextColumns,
  type TextColumn,
} from '../lib/columns'
import {
  handleDropOnDrawer,
  isDragPayload,
  setDragPayload,
  type DropHandlers,
} from '../lib/dnd'
import { CopyInput } from './CopyInput'

// テキスト列の識別キー（builtin はフィールド名、custom は列ID）
const colKey = (col: TextColumn) => (col.kind === 'builtin' ? col.key : col.id)

// 空の引き出し行で入力途中の値を保持する下書き。1文字目から空Partを作らずに済む。
interface Draft {
  values: Record<string, string> // 列キー → 値
  quantity: number
  unit: Part['unit']
}

const emptyDraft = (): Draft => ({ values: {}, quantity: 0, unit: '個' })

// 数量以外（テキスト列）がすべて空なら未入力とみなす
const isBlank = (d: Draft) =>
  d.quantity === 0 && Object.values(d.values).every((v) => !v)

// 下書きを Part の初期値に変換する
function draftToPart(d: Draft, columns: TextColumn[]): Partial<Part> {
  const init: Partial<Part> = { quantity: d.quantity, unit: d.unit, custom: {} }
  for (const col of columns) {
    const v = d.values[colKey(col)] ?? ''
    if (col.kind === 'builtin') init[col.key] = v
    else init.custom![col.id] = v
  }
  return init
}

interface Props {
  shelf: Shelf
  letter: string
  matchedDrawerIds: Set<string>
  selectedDrawerId?: string | null
  onSelectDrawer?: (drawerId: string) => void
  onRenameDrawer: (drawerId: string, name: string) => void
  onAddPart: (drawerId: string, values: Partial<Part>) => void
  onUpdatePart: (drawerId: string, partId: string, patch: Partial<Part>) => void
  onRemovePart: (drawerId: string, partId: string) => void
  onOpenDrawer: (drawerId: string) => void
  onRenameColumn: (col: TextColumn, name: string) => void
  onDeleteColumn: (col: TextColumn) => void
  onAddColumn: () => void
  onRestoreColumn: (key: string) => void
  dnd?: DropHandlers // 引き出しの入れ替え・部品の移動（5.17）
}

export function ShelfTable({
  shelf,
  letter,
  matchedDrawerIds,
  selectedDrawerId,
  onSelectDrawer,
  onRenameDrawer,
  onAddPart,
  onUpdatePart,
  onRemovePart,
  onOpenDrawer,
  onRenameColumn,
  onDeleteColumn,
  onAddColumn,
  onRestoreColumn,
  dnd,
}: Props) {
  const [drafts, setDrafts] = useState<Record<string, Draft>>({})
  // ドラッグ中にハイライトするドロップ先の引き出し（5.17）
  const [overDrawerId, setOverDrawerId] = useState<string | null>(null)

  const columns = visibleTextColumns(shelf)
  const hidden = hiddenBuiltins(shelf)

  // 右クリックで選択された引き出しの行を画面内にスクロール
  const selectedRowRef = useRef<HTMLTableRowElement | null>(null)
  useEffect(() => {
    selectedRowRef.current?.scrollIntoView({ block: 'nearest' })
  }, [selectedDrawerId])

  const getDraft = (id: string) => drafts[id] ?? emptyDraft()
  const setDraftValue = (id: string, key: string, value: string) =>
    setDrafts((d) => {
      const cur = d[id] ?? emptyDraft()
      return { ...d, [id]: { ...cur, values: { ...cur.values, [key]: value } } }
    })
  const setDraftQty = (id: string, patch: Partial<Pick<Draft, 'quantity' | 'unit'>>) =>
    setDrafts((d) => ({ ...d, [id]: { ...(d[id] ?? emptyDraft()), ...patch } }))
  const clearDraft = (id: string) =>
    setDrafts((s) => {
      const { [id]: _drop, ...rest } = s
      return rest
    })

  // 行からフォーカスが外れたタイミングで、入力があれば部品として確定する。
  // 副作用(onAddPart)は setState 更新関数の外で呼ぶ。
  // StrictMode は更新関数を二重実行するため、中で呼ぶと部品が二重登録される。
  const commitDraft = (drawerId: string) => {
    const d = drafts[drawerId]
    if (d && !isBlank(d)) onAddPart(drawerId, draftToPart(d, columns))
    clearDraft(drawerId)
  }

  // ファイル選択 → リサイズ済み dataURL を apply に渡す共通処理
  const pickPhoto = async (
    e: React.ChangeEvent<HTMLInputElement>,
    apply: (dataUrl: string) => void,
  ) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    apply(await fileToResizedDataUrl(file))
  }

  // 行（=引き出し）をドロップ先にする共通ハンドラ（5.17）
  const dropProps = (drawerId: string) =>
    dnd
      ? {
          onDragOver: (e: React.DragEvent) => {
            if (!isDragPayload(e)) return
            e.preventDefault()
            setOverDrawerId(drawerId)
          },
          onDragLeave: (e: React.DragEvent) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node)) {
              setOverDrawerId((cur) => (cur === drawerId ? null : cur))
            }
          },
          onDrop: (e: React.DragEvent) => {
            setOverDrawerId(null)
            handleDropOnDrawer(e, drawerId, dnd)
          },
        }
      : {}

  // つかみ手。引き出し単位／部品単位のドラッグ開始点。
  const drawerGrip = (drawerId: string) =>
    dnd && (
      <span
        className="drag-grip"
        draggable
        title="ドラッグで引き出しごと入れ替え"
        aria-label="引き出しを並べ替え"
        onDragStart={(e) => setDragPayload(e, { kind: 'drawer', drawerId })}
      >
        ⠿
      </span>
    )
  const partGrip = (partId: string, fromDrawerId: string) =>
    dnd && (
      <span
        className="drag-grip"
        draggable
        title="ドラッグで別の引き出しへ移動"
        aria-label="部品を移動"
        onDragStart={(e) => setDragPayload(e, { kind: 'part', partId, fromDrawerId })}
      >
        ⠿
      </span>
    )

  return (
    <table className="shelf-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>引き出し名</th>
            {columns.map((col) => (
              <th key={colKey(col)} className="col-head">
                <input
                  className="col-name"
                  value={col.label}
                  aria-label="列名"
                  onChange={(e) => onRenameColumn(col, e.target.value)}
                />
                <button
                  type="button"
                  className="col-del"
                  title="この列を削除"
                  onClick={() => onDeleteColumn(col)}
                >
                  ×
                </button>
              </th>
            ))}
            <th className="qty-head">数量</th>
            <th>写真</th>
            <th className="col-add-head">
              <details className="col-menu">
                <summary title="列を追加">＋ 列</summary>
                <div className="col-menu-pop">
                  <button type="button" onClick={onAddColumn}>新しい列を追加</button>
                  {hidden.map((b) => (
                    <button
                      key={b.key}
                      type="button"
                      onClick={() => onRestoreColumn(b.key)}
                    >
                      「{b.label}」を表示
                    </button>
                  ))}
                </div>
              </details>
            </th>
          </tr>
        </thead>
        <tbody>
          {shelf.drawers.map((drawer) => {
            const label = drawerLabel(letter, drawerSeq(shelf, drawer))
            const matched = matchedDrawerIds.has(drawer.id)
            const selected = selectedDrawerId === drawer.id
            const over = overDrawerId === drawer.id

            if (drawer.parts.length === 0) {
              const d = getDraft(drawer.id)
              return (
                <tr
                  key={drawer.id}
                  ref={selected ? selectedRowRef : undefined}
                  className={`empty${matched ? ' matched' : ''}${selected ? ' selected' : ''}${over ? ' drag-over' : ''}`}
                  onBlur={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                      commitDraft(drawer.id)
                    }
                  }}
                  {...dropProps(drawer.id)}
                >
                  <th scope="row" className="row-id">
                    <button
                      type="button"
                      className="id-select"
                      title="棚でこの引き出しを選択／解除"
                      onClick={() => onSelectDrawer?.(drawer.id)}
                    >
                      {label}
                    </button>
                  </th>
                  <td>
                    <div className="drawer-name-cell">
                      {drawerGrip(drawer.id)}
                      <input
                        className="drawer-name"
                        value={drawer.name}
                        onChange={(e) => onRenameDrawer(drawer.id, e.target.value)}
                      />
                    </div>
                  </td>
                  {columns.map((col) => (
                    <td key={colKey(col)}>
                      <input
                        value={d.values[colKey(col)] ?? ''}
                        onChange={(e) =>
                          setDraftValue(drawer.id, colKey(col), e.target.value)
                        }
                      />
                    </td>
                  ))}
                  <td className="qty-cell">
                    <div className="qty-field">
                      <input
                        type="number"
                        value={d.quantity || ''}
                        onChange={(e) =>
                          setDraftQty(drawer.id, { quantity: Number(e.target.value) || 0 })
                        }
                      />
                      <select
                        value={d.unit}
                        onChange={(e) =>
                          setDraftQty(drawer.id, { unit: e.target.value as Part['unit'] })
                        }
                      >
                        {PART_UNITS.map((u) => (
                          <option key={u} value={u}>{u}</option>
                        ))}
                      </select>
                    </div>
                  </td>
                  <td className="photo-cell">
                    <label className="photo-pick" title="写真を追加">
                      <span className="photo-add">＋</span>
                      <input
                        type="file"
                        accept="image/*"
                        hidden
                        onChange={(e) =>
                          pickPhoto(e, (url) => {
                            onAddPart(drawer.id, {
                              ...draftToPart(getDraft(drawer.id), columns),
                              imageDataUrl: url,
                            })
                            clearDraft(drawer.id)
                          })
                        }
                      />
                    </label>
                  </td>
                  <td />
                </tr>
              )
            }

            return drawer.parts.map((part, i) => (
              <tr
                key={part.id}
                ref={selected && i === 0 ? selectedRowRef : undefined}
                className={`${matched ? 'matched' : ''}${selected ? ' selected' : ''}${over ? ' drag-over' : ''}`}
                {...dropProps(drawer.id)}
              >
                {i === 0 && (
                  <th scope="row" className="row-id" rowSpan={drawer.parts.length}>
                    <button
                      type="button"
                      className="id-select"
                      title="棚でこの引き出しを選択／解除"
                      onClick={() => onSelectDrawer?.(drawer.id)}
                    >
                      {label}
                    </button>
                    <button
                      type="button"
                      className="row-add"
                      title="この引き出しに部品を追加"
                      onClick={() => onAddPart(drawer.id, {})}
                    >
                      ＋
                    </button>
                  </th>
                )}
                {i === 0 && (
                  <td rowSpan={drawer.parts.length}>
                    <div className="drawer-name-cell">
                      {drawerGrip(drawer.id)}
                      <input
                        className="drawer-name"
                        value={drawer.name}
                        onChange={(e) => onRenameDrawer(drawer.id, e.target.value)}
                      />
                    </div>
                  </td>
                )}
                {columns.map((col, ci) => (
                  <td key={colKey(col)}>
                    {ci === 0 ? (
                      <div className="part-name-cell">
                        {partGrip(part.id, drawer.id)}
                        <CopyInput
                          value={partTextValue(part, col)}
                          onChange={(v) =>
                            onUpdatePart(drawer.id, part.id, partTextPatch(part, col, v))
                          }
                        />
                      </div>
                    ) : (
                      <CopyInput
                        value={partTextValue(part, col)}
                        onChange={(v) =>
                          onUpdatePart(drawer.id, part.id, partTextPatch(part, col, v))
                        }
                      />
                    )}
                  </td>
                ))}
                <td className="qty-cell">
                  <div className="qty-field">
                    <input
                      type="number"
                      value={part.quantity || ''}
                      onChange={(e) =>
                        onUpdatePart(drawer.id, part.id, {
                          quantity: Number(e.target.value) || 0,
                        })
                      }
                    />
                    <select
                      value={part.unit}
                      onChange={(e) =>
                        onUpdatePart(drawer.id, part.id, {
                          unit: e.target.value as Part['unit'],
                        })
                      }
                    >
                      {PART_UNITS.map((u) => (
                        <option key={u} value={u}>{u}</option>
                      ))}
                    </select>
                  </div>
                </td>
                <td className="photo-cell">
                  <label className="photo-pick" title={part.imageDataUrl ? '写真を変更' : '写真を追加'}>
                    {part.imageDataUrl ? (
                      <img src={part.imageDataUrl} alt="" width={32} height={32} />
                    ) : (
                      <span className="photo-add">＋</span>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      hidden
                      onChange={(e) =>
                        pickPhoto(e, (url) =>
                          onUpdatePart(drawer.id, part.id, { imageDataUrl: url }),
                        )
                      }
                    />
                  </label>
                  {part.imageDataUrl && (
                    <button
                      type="button"
                      className="photo-clear"
                      title="写真を削除"
                      onClick={() => onUpdatePart(drawer.id, part.id, { imageDataUrl: null })}
                    >
                      ×
                    </button>
                  )}
                </td>
                <td className="row-ops">
                  <button
                    type="button"
                    title="移動"
                    onClick={() => onOpenDrawer(drawer.id)}
                  >
                    ⋯
                  </button>
                  <button
                    type="button"
                    className="del"
                    title="削除"
                    onClick={() => onRemovePart(drawer.id, part.id)}
                  >
                    ×
                  </button>
                </td>
              </tr>
            ))
          })}
        </tbody>
    </table>
  )
}
